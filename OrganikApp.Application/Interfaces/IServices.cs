using OrganikApp.Application.DTOs;

namespace OrganikApp.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}

public interface IProductService
{
    Task<ProductResponseDto> CreateProductAsync(ProductDto dto);
    Task<ProductResponseDto> CreateProductByEmailAsync(string email, ProductDto dto);
    Task<List<ProductResponseDto>> GetAllProductsAsync();
    Task<ProductResponseDto?> GetProductByIdAsync(int id);
    Task<ProductResponseDto?> GetByCertificateHashAsync(string hash);
    Task DeleteProductAsync(int id);
    Task<List<ProductResponseDto>> GetRecommendationsAsync(int buyerId);
}

public interface IOrderService
{
    Task<OrderResponseDto> CreateOrderAsync(CreateOrderDto dto);
    Task<OrderResponseDto> CreateOrderByEmailAsync(string email, CreateOrderDto dto);
    Task<List<OrderResponseDto>> GetOrdersByBuyerIdAsync(int buyerId);
    Task<List<OrderResponseDto>> GetOrdersByEmailAsync(string email);
    Task<List<OrderResponseDto>> GetAllOrdersAsync();
    Task UpdateOrderStatusAsync(int orderId, string status);
    Task UpdateDeliveryLocationAsync(int orderId, double lat, double lng, string address);
    Task<OrderResponseDto?> GetOrderByIdAsync(int orderId);
}

public interface IBidService
{
    Task<BidResponseDto> CreateBidAsync(BidDto dto);
    Task<BidResponseDto> CreateBidByEmailAsync(string email, BidDto dto);
    Task<List<BidResponseDto>> GetBidsByProductIdAsync(int productId);
    Task UpdateBidStatusAsync(int bidId, string action);
}

public interface IAdminService
{
    Task<List<UserResponseDto>> GetAllUsersAsync();
    Task DeleteUserAsync(int id);
    Task<List<OrderResponseDto>> GetAllOrdersAsync();
    Task<AdminStatsDto> GetStatsAsync();
}

public interface IBlockchainLedgerService
{
    Task<List<BlockDto>> GetChainAsync();
    Task<BlockDto> AddBlockAsync(string data, int? productId);
    Task<bool> ValidateChainAsync();
}

public interface IPaymentService
{
    Task<PaymentResponseDto> ProcessPaymentAsync(PaymentRequestDto dto);
}

public interface INotificationService
{
    Task<List<NotificationDto>> GetUserNotificationsAsync(string email);
    Task MarkAsReadAsync(int notificationId);
    Task MarkAllAsReadAsync(string email);
    Task CreateAsync(CreateNotificationDto dto);
    Task<int> GetUnreadCountAsync(string email);
}
