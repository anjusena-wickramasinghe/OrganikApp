using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _service;
    public NotificationController(INotificationService service) => _service = service;

    private string GetEmail()
    {
        var claim = User.FindFirst("email")
            ?? User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress");
        return claim?.Value ?? string.Empty;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var email = GetEmail();
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        return Ok(await _service.GetUserNotificationsAsync(email));
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> UnreadCount()
    {
        var email = GetEmail();
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        return Ok(new { count = await _service.GetUnreadCountAsync(email) });
    }

    [HttpPatch("{id}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        await _service.MarkAsReadAsync(id);
        return NoContent();
    }

    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        var email = GetEmail();
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        await _service.MarkAllAsReadAsync(email);
        return NoContent();
    }
}
