namespace OrganikApp.Domain.Entities;

public class Order
{
    public int Id { get; set; }
    public int BuyerId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Shipped, Delivered
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public double? DeliveryLat { get; set; }
    public double? DeliveryLng { get; set; }
    public string? DeliveryAddress { get; set; }

    public User Buyer { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
