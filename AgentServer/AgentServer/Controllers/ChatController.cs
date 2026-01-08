using AgentServer.Models;
using AgentServer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace AgentServer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly IAgentService _agentService;
        private readonly ILogger<ChatController> _logger;

        public ChatController(IAgentService agentService, ILogger<ChatController> logger)
        {
            _agentService = agentService;
            _logger = logger;
        }

        [HttpPost]
        public async Task<ActionResult<ChatResponse>> SendMessage(ChatRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if(string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "Invalid user token" });
            }
            var response = await _agentService.GetResponseAsync(request.Message, userId);
            return Ok(new ChatResponse
            {
                Response = response,
                Timestamp = DateTime.UtcNow
            });
        }
    }
}
