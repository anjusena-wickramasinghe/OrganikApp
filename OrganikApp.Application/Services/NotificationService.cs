using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _repo;
    private readonly IUserRepository _userRepo;

    public NotificationService(INotificationRepository repo, IUserRepository userRepo)
    {
        _repo = repo;
        _userRepo = userRepo;
    }

    public async Task<List<NotificationDto>> GetUserNotificationsAsync(string email)
    {
        var user = await _userRepo.GetByEmailAsync(email);
        if (user == null) return new List<NotificationDto>();
        var notifications = await _repo.GetByUserIdAsync(user.Id);
        return notifications.Select(Map).ToList();
    }

    public async Task MarkAsReadAsync(int notificationId)
    {
        var notifications = await _repo.GetByUserIdAsync(0);
        // handled in repository
        await _repo.UpdateAsync(new Notification { Id = notificationId, IsRead = true });
    }

    public async Task MarkAllAsReadAsync(string email)
    {
        var user = await _userRepo.GetByEmailAsync(email);
        if (user == null) return;
        await _repo.MarkAllReadAsync(user.Id);
    }

    public async Task CreateAsync(CreateNotificationDto dto)
    {
        var user = await _userRepo.GetByEmailAsync(dto.UserEmail);
        if (user == null) return;
        await _repo.AddAsync(new Notification
        {
            UserId = user.Id,
            Title = dto.Title,
            Message = dto.Message,
            Type = dto.Type
        });
    }

    public async Task<int> GetUnreadCountAsync(string email)
    {
        var user = await _userRepo.GetByEmailAsync(email);
        if (user == null) return 0;
        return await _repo.GetUnreadCountAsync(user.Id);
    }

    private static NotificationDto Map(Notification n) =>
        new(n.Id, n.Title, n.Message, n.Type, n.IsRead, n.CreatedAt);
}
