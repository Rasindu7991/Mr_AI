namespace AgentServer.Services
{
    public interface IAgentService
    {
        Task<string> GetResponseAsync(string userMessage, int userId);
    }
}
