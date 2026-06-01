using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class BidService : IBidService
{
    private readonly IBidRepository _bidRepo;
    private readonly IProductRepository _productRepo;
    private readonly IUserRepository _userRepo;
    private readonly INotificationService _notificationService;

    public BidService(IBidRepository bidRepo, IProductRepository productRepo, IUserRepository userRepo, INotificationService notificationService)
    {
        _bidRepo = bidRepo;
        _productRepo = productRepo;
        _userRepo = userRepo;
        _notificationService = notificationService;
    }

    public async Task<BidResponseDto> CreateBidAsync(BidDto dto)
    {
        var product = await _productRepo.GetByIdAsync(dto.ProductId)
            ?? throw new Exception("Product not found.");
        var buyer = await _userRepo.GetByIdAsync(dto.BuyerId)
            ?? throw new Exception("Buyer not found.");
        var bid = new Bid { ProductId = dto.ProductId, BuyerId = dto.BuyerId, Amount = dto.Amount };
        var saved = await _bidRepo.AddAsync(bid);
        return MapToResponse(saved, product.Name, buyer.Name);
    }

    public async Task<BidResponseDto> CreateBidByEmailAsync(string email, BidDto dto)
    {
        var product = await _productRepo.GetByIdAsync(dto.ProductId)
            ?? throw new Exception("Product not found.");
        var buyer = await _userRepo.GetByEmailAsync(email)
            ?? throw new Exception("Buyer not found.");
        var bid = new Bid { ProductId = dto.ProductId, BuyerId = buyer.Id, Amount = dto.Amount };
        var saved = await _bidRepo.AddAsync(bid);
        // Notify farmer
        var farmer = await _userRepo.GetByIdAsync(product.FarmerId);
        if (farmer != null)
            await _notificationService.CreateAsync(new CreateNotificationDto(
                farmer.Email, "New Bid Received! 🔨",
                $"{buyer.Name} placed a bid of ${dto.Amount} on your product '{product.Name}'.",
                "Bid"));
        // Notify buyer
        await _notificationService.CreateAsync(new CreateNotificationDto(
            buyer.Email, "Bid Placed! 🔨",
            $"Your bid of ${dto.Amount} on '{product.Name}' has been submitted.",
            "Bid"));
        return MapToResponse(saved, product.Name, buyer.Name);
    }

    public async Task<List<BidResponseDto>> GetBidsByProductIdAsync(int productId)
    {
        var bids = await _bidRepo.GetByProductIdAsync(productId);
        return bids.Select(b => MapToResponse(b, b.Product.Name, b.Buyer.Name)).ToList();
    }

    public async Task UpdateBidStatusAsync(int bidId, string action)
    {
        var bid = await _bidRepo.GetByIdAsync(bidId)
            ?? throw new Exception("Bid not found.");
        bid.Status = action == "Accept" ? "Accepted" : "Rejected";
        await _bidRepo.UpdateAsync(bid);
        // Notify buyer
        var buyer = await _userRepo.GetByIdAsync(bid.BuyerId);
        var product = await _productRepo.GetByIdAsync(bid.ProductId);
        if (buyer != null && product != null)
            await _notificationService.CreateAsync(new CreateNotificationDto(
                buyer.Email,
                bid.Status == "Accepted" ? "Bid Accepted! ✅" : "Bid Rejected ❌",
                $"Your bid of ${bid.Amount} on '{product.Name}' was {bid.Status.ToLower()}.",
                "Bid"));
    }

    private static BidResponseDto MapToResponse(Bid b, string productName, string buyerName) =>
        new(b.Id, b.ProductId, productName, buyerName, b.Amount, b.Status, b.CreatedAt);
}
