using Microsoft.EntityFrameworkCore;
using OrganikApp.Application.Interfaces;
using OrganikApp.Domain.Entities;
using OrganikApp.Infrastructure.Data;

namespace OrganikApp.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;
    public UserRepository(AppDbContext db) => _db = db;

    public Task<User?> GetByEmailAsync(string email) =>
        _db.Users.FirstOrDefaultAsync(u => u.Email == email);

    public Task<User?> GetByIdAsync(int id) =>
        _db.Users.FindAsync(id).AsTask();

    public async Task<User> AddAsync(User user)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user;
    }

    public Task<List<User>> GetAllAsync() => _db.Users.ToListAsync();

    public async Task DeleteAsync(User user)
    {
        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
    }
}

public class ProductRepository : IProductRepository
{
    private readonly AppDbContext _db;
    public ProductRepository(AppDbContext db) => _db = db;

    public async Task<Product> AddAsync(Product product)
    {
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return product;
    }

    public Task<Product?> GetByIdAsync(int id) =>
        _db.Products.Include(p => p.Farmer).FirstOrDefaultAsync(p => p.Id == id);

    public Task<List<Product>> GetAllAsync() =>
        _db.Products.Include(p => p.Farmer).ToListAsync();

    public Task<List<Product>> GetByFarmerIdAsync(int farmerId) =>
        _db.Products.Include(p => p.Farmer).Where(p => p.FarmerId == farmerId).ToListAsync();

    public async Task UpdateAsync(Product product)
    {
        _db.Products.Update(product);
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Product product)
    {
        _db.Products.Remove(product);
        await _db.SaveChangesAsync();
    }

    public Task<Product?> GetByCertificateHashAsync(string hash) =>
        _db.Products.Include(p => p.Farmer).FirstOrDefaultAsync(p => p.CertificateHash == hash);
}

public class OrderRepository : IOrderRepository
{
    private readonly AppDbContext _db;
    public OrderRepository(AppDbContext db) => _db = db;

    public async Task<Order> AddAsync(Order order)
    {
        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return order;
    }

    public Task<Order?> GetByIdAsync(int id) =>
        _db.Orders.Include(o => o.OrderItems).FirstOrDefaultAsync(o => o.Id == id);

    public Task<List<Order>> GetByBuyerIdAsync(int buyerId) =>
        _db.Orders.Include(o => o.OrderItems).Where(o => o.BuyerId == buyerId).ToListAsync();

    public Task<List<Order>> GetAllAsync() =>
        _db.Orders.Include(o => o.OrderItems).Include(o => o.Buyer).ToListAsync();

    public async Task UpdateAsync(Order order)
    {
        _db.Orders.Update(order);
        await _db.SaveChangesAsync();
    }
}

public class BidRepository : IBidRepository
{
    private readonly AppDbContext _db;
    public BidRepository(AppDbContext db) => _db = db;

    public async Task<Bid> AddAsync(Bid bid)
    {
        _db.Bids.Add(bid);
        await _db.SaveChangesAsync();
        return bid;
    }

    public Task<Bid?> GetByIdAsync(int id) =>
        _db.Bids.Include(b => b.Product).Include(b => b.Buyer).FirstOrDefaultAsync(b => b.Id == id);

    public Task<List<Bid>> GetByProductIdAsync(int productId) =>
        _db.Bids.Include(b => b.Product).Include(b => b.Buyer).Where(b => b.ProductId == productId).ToListAsync();

    public Task<List<Bid>> GetByBuyerIdAsync(int buyerId) =>
        _db.Bids.Include(b => b.Product).Include(b => b.Buyer).Where(b => b.BuyerId == buyerId).ToListAsync();

    public async Task UpdateAsync(Bid bid)
    {
        _db.Bids.Update(bid);
        await _db.SaveChangesAsync();
    }
}

public class BlockchainRepository : IBlockchainRepository
{
    private readonly AppDbContext _db;
    public BlockchainRepository(AppDbContext db) => _db = db;

    public Task<List<BlockChainBlock>> GetAllAsync() =>
        _db.BlockchainLedger.OrderBy(b => b.Index).ToListAsync();

    public Task<BlockChainBlock?> GetLastAsync() =>
        _db.BlockchainLedger.OrderByDescending(b => b.Index).FirstOrDefaultAsync();

    public async Task<BlockChainBlock> AddAsync(BlockChainBlock block)
    {
        _db.BlockchainLedger.Add(block);
        await _db.SaveChangesAsync();
        return block;
    }
}

public class NotificationRepository : INotificationRepository
{
    private readonly AppDbContext _db;
    public NotificationRepository(AppDbContext db) => _db = db;

    public Task<List<Notification>> GetByUserIdAsync(int userId) =>
        _db.Notifications.Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt).ToListAsync();

    public async Task<Notification> AddAsync(Notification notification)
    {
        _db.Notifications.Add(notification);
        await _db.SaveChangesAsync();
        return notification;
    }

    public async Task UpdateAsync(Notification notification)
    {
        var existing = await _db.Notifications.FindAsync(notification.Id);
        if (existing != null) { existing.IsRead = notification.IsRead; await _db.SaveChangesAsync(); }
    }

    public async Task MarkAllReadAsync(int userId)
    {
        var notifications = await _db.Notifications.Where(n => n.UserId == userId && !n.IsRead).ToListAsync();
        notifications.ForEach(n => n.IsRead = true);
        await _db.SaveChangesAsync();
    }

    public Task<int> GetUnreadCountAsync(int userId) =>
        _db.Notifications.CountAsync(n => n.UserId == userId && !n.IsRead);
}
