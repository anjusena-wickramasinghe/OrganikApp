using System.Security.Cryptography;
using System.Text;

namespace OrganikApp.Blockchain;

public class BlockchainService
{
    // ── Legacy: used by ProductService for certificate hash ──
    public string GenerateHash(string data)
    {
        using var sha256 = SHA256.Create();
        var bytes = Encoding.UTF8.GetBytes(data);
        return Convert.ToBase64String(sha256.ComputeHash(bytes));
    }

    public bool VerifyHash(string data, string hash) => GenerateHash(data) == hash;

    // ── New: block hashing ──
    public string ComputeBlockHash(int index, DateTime timestamp, string data, string previousHash)
    {
        var raw = $"{index}{timestamp:O}{data}{previousHash}";
        return GenerateHash(raw);
    }

    // Validate a chain represented as list of (index, timestamp, data, previousHash, hash) tuples
    public bool ValidateChain(List<(int Index, DateTime Timestamp, string Data, string PreviousHash, string Hash)> chain)
    {
        for (int i = 1; i < chain.Count; i++)
        {
            var cur = chain[i];
            var prev = chain[i - 1];
            var expected = ComputeBlockHash(cur.Index, cur.Timestamp, cur.Data, cur.PreviousHash);
            if (cur.Hash != expected) return false;
            if (cur.PreviousHash != prev.Hash) return false;
        }
        return true;
    }
}
