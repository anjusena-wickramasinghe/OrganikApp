using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepo;
    private readonly IProductRepository _productRepo;
    private readonly IUserRepository _userRepo;
    private readonly INotificationService _notificationService;

    public OrderService(IOrderRepository orderRepo, IProductRepository productRepo, IUserRepository userRepo, INotificationService notificationService)
    {
        _orderRepo = orderRepo;
        _productRepo = productRepo;
        _userRepo = userRepo;
        _notificationService = notificationService;
    }

    public async Task<OrderResponseDto> CreateOrderAsync(CreateOrderDto dto)
    {
        var order = new Order { BuyerId = dto.BuyerId };
        foreach (var item in dto.Items)
        {
            var product = await _productRepo.GetByIdAsync(item.ProductId)
                ?? throw new Exception($"Product {item.ProductId} not found.");
            order.OrderItems.Add(new OrderItem { ProductId = item.ProductId, Quantity = item.Quantity, Price = product.Price });
            order.TotalAmount += product.Price * item.Quantity;
        }
        var saved = await _orderRepo.AddAsync(order);
        // Notify buyer
        var buyer = await _userRepo.GetByIdAsync(saved.BuyerId);
        if (buyer != null)
            await _notificationService.CreateAsync(new CreateNotificationDto(
                buyer.Email, "Order Placed! 📦",
                $"Your order #{saved.Id} has been placed successfully. Total: ${saved.TotalAmount}",
                "Order"));
        return MapToResponse(saved);
    }

    public async Task<OrderResponseDto> CreateOrderByEmailAsync(string email, CreateOrderDto dto)
    {
        var buyer = await _userRepo.GetByEmailAsync(email) ?? throw new Exception("Buyer not found.");
        var order = new Order { BuyerId = buyer.Id };
        foreach (var item in dto.Items)
        {
            var product = await _productRepo.GetByIdAsync(item.ProductId)
                ?? throw new Exception($"Product {item.ProductId} not found.");
            order.OrderItems.Add(new OrderItem { ProductId = item.ProductId, Quantity = item.Quantity, Price = product.Price });
            order.TotalAmount += product.Price * item.Quantity;
        }
        var saved2 = await _orderRepo.AddAsync(order);
        await _notificationService.CreateAsync(new CreateNotificationDto(
            buyer.Email, "Order Placed! 📦",
            $"Your order #{saved2.Id} has been placed. Total: ${saved2.TotalAmount}",
            "Order"));
        return MapToResponse(saved2);
    }

    public async Task<List<OrderResponseDto>> GetAllOrdersAsync()
    {
        var orders = await _orderRepo.GetAllAsync();
        return orders.Select(MapToResponse).ToList();
    }

    public async Task<List<OrderResponseDto>> GetOrdersByBuyerIdAsync(int buyerId)
    {
        var orders = await _orderRepo.GetByBuyerIdAsync(buyerId);
        return orders.Select(MapToResponse).ToList();
    }

    public async Task<List<OrderResponseDto>> GetOrdersByEmailAsync(string email)
    {
        var buyer = await _userRepo.GetByEmailAsync(email);
        if (buyer == null) return new List<OrderResponseDto>();
        var orders = await _orderRepo.GetByBuyerIdAsync(buyer.Id);
        return orders.Select(MapToResponse).ToList();
    }

    public async Task<OrderResponseDto?> GetOrderByIdAsync(int orderId)
    {
        var order = await _orderRepo.GetByIdAsync(orderId);
        return order == null ? null : MapToResponse(order);
    }

    public async Task UpdateOrderStatusAsync(int orderId, string status)
    {
        var order = await _orderRepo.GetByIdAsync(orderId) ?? throw new Exception("Order not found.");
        order.Status = status;
        await _orderRepo.UpdateAsync(order);
        var buyer = await _userRepo.GetByIdAsync(order.BuyerId);
        if (buyer != null)
            await _notificationService.CreateAsync(new CreateNotificationDto(
                buyer.Email,
                status == "Shipped" ? "Order Shipped! 🚚" : status == "Delivered" ? "Order Delivered! ✅" : $"Order #{orderId} Updated",
                $"Your order #{orderId} is now {status}.",
                "Delivery"));
    }

    public async Task UpdateDeliveryLocationAsync(int orderId, double lat, double lng, string address)
    {
        var order = await _orderRepo.GetByIdAsync(orderId) ?? throw new Exception("Order not found.");
        order.DeliveryLat = lat;
        order.DeliveryLng = lng;
        order.DeliveryAddress = address;
        await _orderRepo.UpdateAsync(order);
    }

    private static OrderResponseDto MapToResponse(Order o) =>
        new(o.Id, o.TotalAmount, o.Status, o.CreatedAt,
            o.OrderItems.Select(i => new OrderItemDto(i.ProductId, i.Quantity)).ToList(),
            o.DeliveryLat, o.DeliveryLng, o.DeliveryAddress);
}
