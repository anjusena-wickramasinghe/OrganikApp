using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.Application.Services;

public class AdminService : IAdminService
{
    private readonly IUserRepository _userRepo;
    private readonly IOrderRepository _orderRepo;
    private readonly IProductRepository _productRepo;

    public AdminService(IUserRepository userRepo, IOrderRepository orderRepo, IProductRepository productRepo)
    {
        _userRepo = userRepo;
        _orderRepo = orderRepo;
        _productRepo = productRepo;
    }

    public async Task<List<UserResponseDto>> GetAllUsersAsync()
    {
        var users = await _userRepo.GetAllAsync();
        return users.Select(u => new UserResponseDto(u.Id, u.Name, u.Email, u.Role, u.CreatedAt)).ToList();
    }

    public async Task DeleteUserAsync(int id)
    {
        var user = await _userRepo.GetByIdAsync(id) ?? throw new Exception("User not found.");
        await _userRepo.DeleteAsync(user);
    }

    public async Task<List<OrderResponseDto>> GetAllOrdersAsync()
    {
        var orders = await _orderRepo.GetAllAsync();
        return orders.Select(o => new OrderResponseDto(
            o.Id, o.TotalAmount, o.Status, o.CreatedAt,
            o.OrderItems.Select(i => new OrderItemDto(i.ProductId, i.Quantity)).ToList(),
            o.DeliveryLat, o.DeliveryLng, o.DeliveryAddress
        )).ToList();
    }

    public async Task<AdminStatsDto> GetStatsAsync()
    {
        var users = await _userRepo.GetAllAsync();
        var orders = await _orderRepo.GetAllAsync();
        var products = await _productRepo.GetAllAsync();

        // Monthly stats (last 6 months)
        var monthly = orders
            .GroupBy(o => new { o.CreatedAt.Year, o.CreatedAt.Month })
            .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
            .TakeLast(6)
            .Select(g => new MonthlyStatDto(
                new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM yy"),
                g.Count(),
                g.Sum(o => o.TotalAmount)
            )).ToList();

        // Top products by total units sold
        var productSales = orders
            .SelectMany(o => o.OrderItems)
            .GroupBy(i => i.ProductId)
            .Select(g => new
            {
                ProductId = g.Key,
                TotalSold = g.Sum(i => i.Quantity),
                TotalRevenue = g.Sum(i => i.Quantity * i.Price)
            })
            .OrderByDescending(x => x.TotalSold)
            .Take(5)
            .ToList();

        var topProducts = productSales.Select(ps =>
        {
            var p = products.FirstOrDefault(x => x.Id == ps.ProductId);
            return new TopProductDto(ps.ProductId, p?.Name ?? "Unknown", p?.Farmer?.Name ?? "Unknown", ps.TotalSold, ps.TotalRevenue);
        }).ToList();

        // Farmer rankings by revenue
        var farmerRankings = products
            .GroupBy(p => new { p.FarmerId, p.Farmer.Name })
            .Select(g =>
            {
                var farmerProductIds = g.Select(p => p.Id).ToHashSet();
                var sales = orders.SelectMany(o => o.OrderItems)
                    .Where(i => farmerProductIds.Contains(i.ProductId));
                return new FarmerRankDto(
                    g.Key.FarmerId, g.Key.Name,
                    g.Count(),
                    sales.Sum(i => i.Quantity),
                    sales.Sum(i => i.Quantity * i.Price)
                );
            })
            .OrderByDescending(f => f.TotalRevenue)
            .Take(5)
            .ToList();

        // Revenue prediction: simple linear regression on monthly revenue
        var predicted = PredictNextMonthRevenue(monthly);

        return new AdminStatsDto(
            users.Count, products.Count, orders.Count,
            orders.Sum(o => o.TotalAmount),
            users.Count(u => u.Role == "Farmer"),
            users.Count(u => u.Role == "Buyer"),
            products.Count(p => p.IsOrganicCertified),
            monthly, topProducts, farmerRankings, predicted
        );
    }

    private static decimal PredictNextMonthRevenue(List<MonthlyStatDto> monthly)
    {
        if (monthly.Count < 2) return monthly.LastOrDefault()?.Revenue ?? 0;
        int n = monthly.Count;
        double sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        for (int i = 0; i < n; i++)
        {
            sumX += i; sumY += (double)monthly[i].Revenue;
            sumXY += i * (double)monthly[i].Revenue; sumX2 += i * i;
        }
        double slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        double intercept = (sumY - slope * sumX) / n;
        return Math.Max(0, (decimal)(intercept + slope * n));
    }
}
