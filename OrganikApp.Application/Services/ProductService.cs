using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Blockchain;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _repo;
    private readonly IUserRepository _userRepo;
    private readonly IOrderRepository _orderRepo;
    private readonly BlockchainService _blockchain;
    private readonly IBlockchainLedgerService _ledger;

    public ProductService(IProductRepository repo, IUserRepository userRepo, IOrderRepository orderRepo, BlockchainService blockchain, IBlockchainLedgerService ledger)
    {
        _repo = repo;
        _userRepo = userRepo;
        _orderRepo = orderRepo;
        _blockchain = blockchain;
        _ledger = ledger;
    }

    public async Task<ProductResponseDto> CreateProductAsync(ProductDto dto)
    {
        var farmer = await _userRepo.GetByIdAsync(dto.FarmerId) ?? throw new Exception("Farmer not found.");
        var product = new Product
        {
            Name = dto.Name, Description = dto.Description, Price = dto.Price,
            Quantity = dto.Quantity, FarmerId = dto.FarmerId, IsOrganicCertified = dto.IsOrganicCertified
        };
        if (dto.IsOrganicCertified)
            product.CertificateHash = _blockchain.GenerateHash($"{dto.Name}{dto.Price}{dto.FarmerId}{DateTime.UtcNow}");
        var saved = await _repo.AddAsync(product);
        return MapToResponse(saved, farmer.Name);
    }

    public async Task<ProductResponseDto> CreateProductByEmailAsync(string email, ProductDto dto)
    {
        var farmer = await _userRepo.GetByEmailAsync(email) ?? throw new Exception("Farmer not found.");
        var product = new Product
        {
            Name = dto.Name, Description = dto.Description, Price = dto.Price,
            Quantity = dto.Quantity, FarmerId = farmer.Id, IsOrganicCertified = dto.IsOrganicCertified
        };
        if (dto.IsOrganicCertified)
            product.CertificateHash = _blockchain.GenerateHash($"{dto.Name}{dto.Price}{farmer.Id}{DateTime.UtcNow}");
        var saved = await _repo.AddAsync(product);
        if (saved.IsOrganicCertified && saved.CertificateHash != null)
            await _ledger.AddBlockAsync($"Product:{saved.Name}|Farmer:{farmer.Name}|Hash:{saved.CertificateHash}", saved.Id);
        return MapToResponse(saved, farmer.Name);
    }

    public async Task<List<ProductResponseDto>> GetAllProductsAsync()
    {
        var products = await _repo.GetAllAsync();
        return products.Select(p => MapToResponse(p, p.Farmer.Name)).ToList();
    }

    public async Task<ProductResponseDto?> GetProductByIdAsync(int id)
    {
        var product = await _repo.GetByIdAsync(id);
        return product == null ? null : MapToResponse(product, product.Farmer.Name);
    }

    public async Task<ProductResponseDto?> GetByCertificateHashAsync(string hash)
    {
        var product = await _repo.GetByCertificateHashAsync(hash);
        return product == null ? null : MapToResponse(product, product.Farmer.Name);
    }

    public async Task DeleteProductAsync(int id)
    {
        var product = await _repo.GetByIdAsync(id) ?? throw new Exception("Product not found.");
        await _repo.DeleteAsync(product);
    }

    // Smart Recommendations: find products from same farmers the buyer has ordered from,
    // excluding products the buyer already ordered.
    public async Task<List<ProductResponseDto>> GetRecommendationsAsync(int buyerId)
    {
        var orders = await _orderRepo.GetByBuyerIdAsync(buyerId);
        var orderedProductIds = orders.SelectMany(o => o.OrderItems.Select(i => i.ProductId)).ToHashSet();

        if (orderedProductIds.Count == 0)
        {
            // Cold start: return top 6 certified products
            var all = await _repo.GetAllAsync();
            return all.Where(p => p.IsOrganicCertified)
                      .OrderByDescending(p => p.CreatedAt)
                      .Take(6)
                      .Select(p => MapToResponse(p, p.Farmer.Name))
                      .ToList();
        }

        // Get farmer IDs from past orders
        var allProducts = await _repo.GetAllAsync();
        var orderedProducts = allProducts.Where(p => orderedProductIds.Contains(p.Id)).ToList();
        var preferredFarmerIds = orderedProducts.Select(p => p.FarmerId).ToHashSet();

        // Recommend: same farmer, not yet ordered, sorted by certified first
        var recommendations = allProducts
            .Where(p => !orderedProductIds.Contains(p.Id) && preferredFarmerIds.Contains(p.FarmerId))
            .OrderByDescending(p => p.IsOrganicCertified)
            .ThenByDescending(p => p.CreatedAt)
            .Take(6)
            .Select(p => MapToResponse(p, p.Farmer.Name))
            .ToList();

        // If not enough, pad with other certified products
        if (recommendations.Count < 3)
        {
            var extra = allProducts
                .Where(p => !orderedProductIds.Contains(p.Id) && !preferredFarmerIds.Contains(p.FarmerId) && p.IsOrganicCertified)
                .Take(6 - recommendations.Count)
                .Select(p => MapToResponse(p, p.Farmer.Name));
            recommendations.AddRange(extra);
        }

        return recommendations;
    }

    private static ProductResponseDto MapToResponse(Product p, string farmerName) =>
        new(p.Id, p.Name, p.Description, p.Price, p.Quantity, farmerName, p.IsOrganicCertified, p.CertificateHash, p.ImageUrl);
}
