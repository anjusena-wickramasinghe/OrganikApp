using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CertificateController : ControllerBase
{
    private readonly IProductService _productService;
    private readonly IBlockchainLedgerService _ledger;

    public CertificateController(IProductService productService, IBlockchainLedgerService ledger)
    {
        _productService = productService;
        _ledger = ledger;
    }

    [HttpGet("verify/{productId}")]
    public async Task<IActionResult> Verify(int productId)
    {
        var product = await _productService.GetProductByIdAsync(productId);
        if (product == null) return NotFound();
        if (!product.IsOrganicCertified || product.CertificateHash == null)
            return Ok(new { IsVerified = false, Message = "Product is not organically certified." });
        return Ok(new { IsVerified = true, product.CertificateHash, product.Name, product.IsOrganicCertified });
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchByHash([FromQuery] string hash)
    {
        if (string.IsNullOrWhiteSpace(hash)) return BadRequest(new { Message = "Hash is required." });
        var product = await _productService.GetByCertificateHashAsync(hash);
        if (product == null) return NotFound(new { Message = "No product found with this certificate hash." });
        return Ok(new { IsVerified = true, product.Id, product.Name, product.Description, product.FarmerName, product.Price, product.CertificateHash, product.IsOrganicCertified, product.ImageUrl });
    }

    // ── Blockchain chain endpoints ──
    [HttpGet("chain")]
    public async Task<IActionResult> GetChain() => Ok(await _ledger.GetChainAsync());

    [HttpGet("chain/validate")]
    public async Task<IActionResult> ValidateChain()
    {
        var isValid = await _ledger.ValidateChainAsync();
        return Ok(new { IsValid = isValid, Message = isValid ? "Chain is intact." : "Chain has been tampered!" });
    }

    [HttpGet("qr/{productId}")]
    public async Task<IActionResult> GetQrData(int productId)
    {
        var product = await _productService.GetProductByIdAsync(productId);
        if (product == null) return NotFound();
        return Ok(new
        {
            productId = product.Id,
            name = product.Name,
            farmerName = product.FarmerName,
            isOrganicCertified = product.IsOrganicCertified,
            certificateHash = product.CertificateHash,
            verifyUrl = $"http://192.168.249.26:5173/verify/{product.Id}"
        });
    }

    [HttpPost("chain/add")]
    public async Task<IActionResult> AddBlock([FromBody] AddBlockRequest req)
    {
        var block = await _ledger.AddBlockAsync(req.Data, req.ProductId);
        return Ok(block);
    }
}

public record AddBlockRequest(string Data, int? ProductId);
