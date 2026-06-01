using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task<User> AddAsync(User user);
    Task<List<User>> GetAllAsync();
    Task DeleteAsync(User user);
}

public interface IProductRepository
{
    Task<Product> AddAsync(Product product);
    Task<Product?> GetByIdAsync(int id);
    Task<List<Product>> GetAllAsync();
    Task<List<Product>> GetByFarmerIdAsync(int farmerId);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Product product);
    Task<Product?> GetByCertificateHashAsync(string hash);
}

public interface IOrderRepository
{
    Task<Order> AddAsync(Order order);
    Task<Order?> GetByIdAsync(int id);
    Task<List<Order>> GetByBuyerIdAsync(int buyerId);
    Task<List<Order>> GetAllAsync();
    Task UpdateAsync(Order order);
}

public interface IBidRepository
{
    Task<Bid> AddAsync(Bid bid);
    Task<Bid?> GetByIdAsync(int id);
    Task<List<Bid>> GetByProductIdAsync(int productId);
    Task<List<Bid>> GetByBuyerIdAsync(int buyerId);
    Task UpdateAsync(Bid bid);
}

public interface IBlockchainRepository
{
    Task<List<BlockChainBlock>> GetAllAsync();
    Task<BlockChainBlock?> GetLastAsync();
    Task<BlockChainBlock> AddAsync(BlockChainBlock block);
}

public interface INotificationRepository
{
    Task<List<Notification>> GetByUserIdAsync(int userId);
    Task<Notification> AddAsync(Notification notification);
    Task UpdateAsync(Notification notification);
    Task MarkAllReadAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
}
