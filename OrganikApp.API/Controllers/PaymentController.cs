using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PaymentController : ControllerBase
{
    private readonly IPaymentService _service;
    public PaymentController(IPaymentService service) => _service = service;

    [HttpPost]
    public async Task<IActionResult> Process(PaymentRequestDto dto)
    {
        try
        {
            var result = await _service.ProcessPaymentAsync(dto);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }
}
