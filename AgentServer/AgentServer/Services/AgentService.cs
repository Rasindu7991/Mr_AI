using AgentServer.Data;
using AgentServer.Models;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;

namespace AgentServer.Services
{
    public class AgentService : IAgentService
    {
        private readonly Kernel _kernel; // Fixed typo: kernal → kernel
        private readonly AppDbContext _context;
        private readonly ILogger<AgentService> _logger;

        public AgentService(IConfiguration configuration, AppDbContext context, ILogger<AgentService> logger)
        {
            _context = context;
            _logger = logger;

            var apiKey = configuration["OpenAI:ApiKey"] ?? throw new InvalidOperationException("OpenAI API Key not configured");
            var modelId = configuration["OpenAI:ModelId"] ?? "gpt-3.5-turbo";

            var builder = Kernel.CreateBuilder();
            builder.AddOpenAIChatCompletion(
                modelId: modelId,
                apiKey: apiKey
            );

            _kernel = builder.Build(); // Fixed typo here too
        }

        public async Task<string> GetResponseAsync(string userMessage, int userId)
        {
            try
            {
                var userChatMessage = new ChatMessage
                {
                    UserId = userId,
                    Role = "user",
                    Content = userMessage,
                    Timestamp = DateTime.UtcNow
                };
                _context.ChatMessages.Add(userChatMessage);

                var history = _context.ChatMessages
                    .Where(m => m.UserId == userId)
                    .OrderByDescending(m => m.Timestamp)
                    .Take(10)
                    .OrderBy(m => m.Timestamp)
                    .ToList();

                var chatHistory = new ChatHistory();
                chatHistory.AddSystemMessage(
                    "You are a helpful and friendly customer support agent. " +
                    "Your goal is to assist customers with their inquiries, provide clear solutions, " +
                    "and maintain a professional yet warm tone. " +
                    "If you don't know something, be honest and offer to escalate the issue. " +
                    "Keep responses concise and helpful.");

                foreach (var msg in history)
                {
                    if (msg.Role == "user")
                    {
                        chatHistory.AddUserMessage(msg.Content);
                    }
                    else if (msg.Role == "assistant")
                    {
                        chatHistory.AddAssistantMessage(msg.Content);
                    }
                }
                chatHistory.AddUserMessage(userMessage);

                // Get AI response using Semantic Kernel
                var chatCompletion = _kernel.GetRequiredService<IChatCompletionService>(); // Fixed typo
                var response = await chatCompletion.GetChatMessageContentAsync(chatHistory);

                var assistantResponse = response.Content ?? "I apologize, but I couldn't generate a response. Please try again.";

                // Save assistant response to database
                var assistantMessage = new ChatMessage
                {
                    UserId = userId,
                    Role = "assistant",
                    Content = assistantResponse,
                    Timestamp = DateTime.UtcNow
                };
                _context.ChatMessages.Add(assistantMessage);
                await _context.SaveChangesAsync();
                return assistantResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting agent response for user {UserId}", userId);
                return "I apologize, but I'm experiencing technical difficulties at the moment. Please try again later.";
            }
        }
    }
}
