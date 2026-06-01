using Microsoft.AspNetCore.Mvc;
using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;

namespace OrganikApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        try { return Ok(await _authService.RegisterAsync(dto)); }
        catch (Exception ex) { return BadRequest(new { ex.Message }); }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        try { return Ok(await _authService.LoginAsync(dto)); }
        catch (Exception ex) { return Unauthorized(new { ex.Message }); }
    }
}
