using Microsoft.AspNetCore.SignalR;

namespace OrganikApp.API.Hubs;

public class DeliveryHub : Hub
{
    public async Task UpdateLocation(int orderId, double lat, double lng, string address)
    {
        await Clients.All.SendAsync("LocationUpdated", new
        {
            orderId,
            lat,
            lng,
            address,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task UpdateStatus(int orderId, string status)
    {
        await Clients.All.SendAsync("StatusUpdated", new
        {
            orderId,
            status,
            timestamp = DateTime.UtcNow
        });
    }
}
