using OrganikApp.Application.DTOs;

namespace OrganikApp.Application.Interfaces;

public interface ITokenService
{
    string GenerateToken(int userId, string email, string role);
}
