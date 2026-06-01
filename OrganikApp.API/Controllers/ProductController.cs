using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductController : ControllerBase
{
    private readonly IProductService _service;
    private readonly AppDbContext _db;
    public ProductController(IProductService service, AppDbContext db) 
    {
        _service = service;
        _db = db;
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create(ProductDto dto)
    {
        try
        {
            var emailClaim = User.FindFirst("email")
                ?? User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress");
            if (emailClaim == null) return Unauthorized(new { Message = "Email not found in token." });
            var productWithEmail = dto with { FarmerId = 0 };
            return Ok(await _service.CreateProductByEmailAsync(emailClaim.Value, productWithEmail));
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpPost("{id}/upload-image")]
    [Authorize]
    public async Task<IActionResult> UploadImage(int id, IFormFile image)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound();

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "products");
        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{id}_{Guid.NewGuid()}{Path.GetExtension(image.FileName)}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
            await image.CopyToAsync(stream);

        product.ImageUrl = $"/images/products/{fileName}";
        await _db.SaveChangesAsync();

        return Ok(new { product.ImageUrl });
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllProductsAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _service.GetProductByIdAsync(id);
        return product == null ? NotFound() : Ok(product);
    }

    [HttpGet("recommendations/{buyerId}")]
    public async Task<IActionResult> GetRecommendations(int buyerId) =>
        Ok(await _service.GetRecommendationsAsync(buyerId));
}
