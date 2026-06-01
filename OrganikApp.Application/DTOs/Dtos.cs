namespace OrganikApp.Application.DTOs;

public record RegisterDto(string Name, string Email, string Password, string Role);
public record LoginDto(string Email, string Password);
public record AuthResponseDto(string Token, string Name, string Role, int UserId);
public record UserResponseDto(int Id, string Name, string Email, string Role, DateTime CreatedAt);

public record ProductDto(string Name, string Description, decimal Price, int Quantity, int FarmerId, bool IsOrganicCertified);
public record ProductResponseDto(int Id, string Name, string Description, decimal Price, int Quantity, string FarmerName, bool IsOrganicCertified, string? CertificateHash, string? ImageUrl);

public record CreateOrderDto(int BuyerId, List<OrderItemDto> Items);
public record OrderItemDto(int ProductId, int Quantity);
public record OrderResponseDto(int Id, decimal TotalAmount, string Status, DateTime CreatedAt, List<OrderItemDto> Items,
    double? DeliveryLat = null, double? DeliveryLng = null, string? DeliveryAddress = null);

public record BidDto(int ProductId, int BuyerId, decimal Amount);
public record BidResponseDto(int Id, int ProductId, string ProductName, string BuyerName, decimal Amount, string Status, DateTime CreatedAt);

public record UpdateOrderStatusDto(string Status);
public record BidActionDto(string Action);
public record UpdateDeliveryLocationDto(double Lat, double Lng, string Address);

// Blockchain
public record BlockDto(int Index, string Data, string PreviousHash, string Hash, DateTime Timestamp, int? ProductId);

// Analytics
public record MonthlyStatDto(string Month, int Orders, decimal Revenue);
public record TopProductDto(int ProductId, string Name, string FarmerName, int TotalSold, decimal TotalRevenue);
public record FarmerRankDto(int FarmerId, string Name, int ProductCount, int TotalSold, decimal TotalRevenue);
public record AdminStatsDto(
    int TotalUsers, int TotalProducts, int TotalOrders, decimal TotalRevenue,
    int Farmers, int Buyers, int CertifiedProducts,
    List<MonthlyStatDto> Monthly,
    List<TopProductDto> TopProducts,
    List<FarmerRankDto> FarmerRankings,
    decimal PredictedNextMonthRevenue
);

// Payment
public record PaymentRequestDto(int OrderId, string CardNumber, string CardHolder, string Expiry, string Cvv);
public record PaymentResponseDto(bool Success, string TransactionId, string Message, decimal Amount, DateTime PaidAt);

// Notification
public record NotificationDto(int Id, string Title, string Message, string Type, bool IsRead, DateTime CreatedAt);
public record CreateNotificationDto(string UserEmail, string Title, string Message, string Type);
