namespace OrganikApp.Domain.Entities;

public class BlockChainBlock
{
    public int Id { get; set; }
    public int Index { get; set; }
    public string Data { get; set; } = string.Empty;
    public string PreviousHash { get; set; } = "0";
    public string Hash { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public int? ProductId { get; set; }
}
