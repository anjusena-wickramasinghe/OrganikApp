using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BidController : ControllerBase
{
    private readonly IBidService _service;
    public BidController(IBidService service) => _service = service;

    private string GetUserEmail()
    {
        var claim = User.FindFirst("email")
            ?? User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress");
        return claim?.Value ?? string.Empty;
    }

    [HttpPost]
    public async Task<IActionResult> Create(BidDto dto)
    {
        try
        {
            var email = GetUserEmail();
            if (string.IsNullOrEmpty(email)) return Unauthorized();
            return Ok(await _service.CreateBidByEmailAsync(email, dto));
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpGet("product/{productId}")]
    public async Task<IActionResult> GetByProduct(int productId) =>
        Ok(await _service.GetBidsByProductIdAsync(productId));

    [HttpPatch("{id}/action")]
    public async Task<IActionResult> UpdateStatus(int id, BidActionDto dto)
    {
        try
        {
            await _service.UpdateBidStatusAsync(id, dto.Action);
            return NoContent();
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }
}
