using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.Application.Services;

public class PaymentService : IPaymentService
{
    private readonly IOrderService _orderService;
    private readonly INotificationService _notificationService;
    private readonly IUserRepository _userRepo;
    private readonly IOrderRepository _orderRepo;

    public PaymentService(IOrderService orderService, INotificationService notificationService,
        IUserRepository userRepo, IOrderRepository orderRepo)
    {
        _orderService = orderService;
        _notificationService = notificationService;
        _userRepo = userRepo;
        _orderRepo = orderRepo;
    }

    public async Task<PaymentResponseDto> ProcessPaymentAsync(PaymentRequestDto dto)
    {
        // Validate card (simulation)
        if (string.IsNullOrWhiteSpace(dto.CardNumber) || dto.CardNumber.Replace(" ", "").Length < 16)
            return new PaymentResponseDto(false, "", "Invalid card number.", 0, DateTime.UtcNow);

        if (string.IsNullOrWhiteSpace(dto.Cvv) || dto.Cvv.Length < 3)
            return new PaymentResponseDto(false, "", "Invalid CVV.", 0, DateTime.UtcNow);

        // Get order
        var order = await _orderRepo.GetByIdAsync(dto.OrderId);
        if (order == null)
            return new PaymentResponseDto(false, "", "Order not found.", 0, DateTime.UtcNow);

        // Simulate payment processing (95% success rate)
        var random = new Random();
        var success = random.Next(100) < 95;

        if (!success)
            return new PaymentResponseDto(false, "", "Payment declined by bank. Please try again.", 0, DateTime.UtcNow);

        // Generate transaction ID
        var transactionId = $"TXN-{DateTime.UtcNow:yyyyMMddHHmmss}-{random.Next(1000, 9999)}";

        // Update order status to Shipped
        await _orderService.UpdateOrderStatusAsync(dto.OrderId, "Shipped");

        // Send notification to buyer
        var buyer = await _userRepo.GetByIdAsync(order.BuyerId);
        if (buyer != null)
        {
            await _notificationService.CreateAsync(new CreateNotificationDto(
                buyer.Email,
                "Payment Successful! 💳",
                $"Your payment of ${order.TotalAmount} for Order #{dto.OrderId} was successful. Transaction ID: {transactionId}",
                "Payment"
            ));
        }

        return new PaymentResponseDto(true, transactionId, "Payment successful!", order.TotalAmount, DateTime.UtcNow);
    }
}
