using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly IOrderService _service;
    public OrderController(IOrderService service) => _service = service;

    private string GetUserEmail()
    {
        var claim = User.FindFirst("email")
            ?? User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress");
        return claim?.Value ?? string.Empty;
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderDto dto)
    {
        try
        {
            var email = GetUserEmail();
            if (string.IsNullOrEmpty(email)) return Unauthorized();
            return Ok(await _service.CreateOrderByEmailAsync(email, dto));
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpGet("buyer/{buyerId}")]
    public async Task<IActionResult> GetByBuyer(int buyerId) =>
        Ok(await _service.GetOrdersByBuyerIdAsync(buyerId));

    [HttpGet("my")]
    public async Task<IActionResult> GetMyOrders()
    {
        var email = GetUserEmail();
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        return Ok(await _service.GetOrdersByEmailAsync(email));
    }

    [HttpGet("all-orders")]
    public async Task<IActionResult> GetAllOrders()
    {
        try
        {
            return Ok(await _service.GetAllOrdersAsync());
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, UpdateOrderStatusDto dto)
    {
        try
        {
            await _service.UpdateOrderStatusAsync(id, dto.Status);
            return NoContent();
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var order = await _service.GetOrderByIdAsync(id);
        return order == null ? NotFound() : Ok(order);
    }

    [HttpPatch("{id}/location")]
    public async Task<IActionResult> UpdateLocation(int id, UpdateDeliveryLocationDto dto)
    {
        try
        {
            await _service.UpdateDeliveryLocationAsync(id, dto.Lat, dto.Lng, dto.Address);
            return NoContent();
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }
}
