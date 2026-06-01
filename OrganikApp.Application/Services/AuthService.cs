using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepo;
    private readonly ITokenService _tokenService;

    public AuthService(IUserRepository userRepo, ITokenService tokenService)
    {
        _userRepo = userRepo;
        _tokenService = tokenService;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var existing = await _userRepo.GetByEmailAsync(dto.Email);
        if (existing != null) throw new Exception("Email already registered.");

        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role
        };

        var saved = await _userRepo.AddAsync(user);
        var token = _tokenService.GenerateToken(saved.Id, saved.Email, saved.Role);
        return new AuthResponseDto(token, saved.Name, saved.Role, saved.Id);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _userRepo.GetByEmailAsync(dto.Email)
            ?? throw new Exception("Invalid credentials.");

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new Exception("Invalid credentials.");

        var token = _tokenService.GenerateToken(user.Id, user.Email, user.Role);
        return new AuthResponseDto(token, user.Name, user.Role, user.Id);
    }
}
