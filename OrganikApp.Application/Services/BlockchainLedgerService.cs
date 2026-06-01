using OrganikApp.Application.DTOs;
using OrganikApp.Application.Interfaces;
using OrganikApp.Blockchain;
using OrganikApp.Domain.Entities;

namespace OrganikApp.Application.Services;

public class BlockchainLedgerService : IBlockchainLedgerService
{
    private readonly IBlockchainRepository _repo;
    private readonly BlockchainService _blockchain;

    public BlockchainLedgerService(IBlockchainRepository repo, BlockchainService blockchain)
    {
        _repo = repo;
        _blockchain = blockchain;
    }

    public async Task<List<BlockDto>> GetChainAsync()
    {
        var blocks = await _repo.GetAllAsync();
        return blocks.Select(b => new BlockDto(b.Index, b.Data, b.PreviousHash, b.Hash, b.Timestamp, b.ProductId)).ToList();
    }

    public async Task<BlockDto> AddBlockAsync(string data, int? productId)
    {
        var last = await _repo.GetLastAsync();
        var previousHash = last?.Hash ?? "0";
        var index = (last?.Index ?? -1) + 1;
        var timestamp = DateTime.UtcNow;
        var hash = _blockchain.ComputeBlockHash(index, timestamp, data, previousHash);

        var block = new BlockChainBlock
        {
            Index = index,
            Data = data,
            PreviousHash = previousHash,
            Hash = hash,
            Timestamp = timestamp,
            ProductId = productId
        };

        var saved = await _repo.AddAsync(block);
        return new BlockDto(saved.Index, saved.Data, saved.PreviousHash, saved.Hash, saved.Timestamp, saved.ProductId);
    }

    public async Task<bool> ValidateChainAsync()
    {
        var blocks = await _repo.GetAllAsync();
        var tuples = blocks.Select(b => (b.Index, b.Timestamp, b.Data, b.PreviousHash, b.Hash)).ToList();
        return _blockchain.ValidateChain(tuples);
    }
}
