using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;
    private readonly IProductService _productService;

    public AdminController(IAdminService adminService, IProductService productService)
    {
        _adminService = adminService;
        _productService = productService;
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers() => Ok(await _adminService.GetAllUsersAsync());

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        try { await _adminService.DeleteUserAsync(id); return NoContent(); }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpGet("products")]
    public async Task<IActionResult> GetAllProducts() => Ok(await _productService.GetAllProductsAsync());

    [HttpDelete("products/{id}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        try { await _productService.DeleteProductAsync(id); return NoContent(); }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpGet("orders")]
    public async Task<IActionResult> GetAllOrders() => Ok(await _adminService.GetAllOrdersAsync());

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats() => Ok(await _adminService.GetStatsAsync());
}
