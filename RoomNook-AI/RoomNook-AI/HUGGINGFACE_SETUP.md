# 🤗 Hugging Face AI Integration Setup

This guide will help you set up the Hugging Face API integration for the RoomNook AI chatbot.

## 🚀 Quick Setup

### Option 1: Automated Setup (Recommended)
```bash
# Run the setup script
setup-huggingface.bat
```

### Option 2: Manual Setup
1. Get your Hugging Face token from [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Create a new token with "Read" permissions
3. Copy the token
4. Open `backend/.env` file
5. Add or update: `HF_TOKEN=your_token_here`
6. Restart the backend server

## 🔧 Configuration Details

### Environment Variables
Add to your `backend/.env` file:
```env
# Hugging Face Configuration
HF_TOKEN=your_huggingface_token_here
```

### API Model Used
- **Model**: `deepseek-ai/DeepSeek-V3-0324`
- **Max Tokens**: 500
- **Temperature**: 0.7
- **Features**: Chat completion with system prompts

## 🎯 Features

### AI-Powered Chatbot
- **Smart Responses**: Context-aware responses about PGs, roommates, and mess services
- **Personalized Recommendations**: Based on user profile and preferences
- **Fallback System**: Graceful degradation to rule-based responses if API fails

### System Prompts
The AI is configured with specialized prompts for:
- PG accommodation advice
- Roommate matching guidance
- Mess service recommendations
- General housing queries

## 🔄 How It Works

1. **User Input**: User types a message in the chatbot
2. **API Call**: Frontend sends request to backend `/api/ai/assistant`
3. **Hugging Face API**: Backend calls Hugging Face with contextual prompt
4. **Response**: AI-generated response returned to user
5. **Fallback**: If API fails, uses rule-based responses

## 🛠️ Troubleshooting

### Common Issues

#### 1. "AI assistant is temporarily unavailable"
- Check if `HF_TOKEN` is set correctly in `.env`
- Verify token has proper permissions (Read access)
- Check internet connection

#### 2. "Hugging Face API error"
- Token might be invalid or expired
- API quota might be exceeded
- Check Hugging Face service status

#### 3. Fallback responses only
- This is normal behavior when API is unavailable
- System gracefully falls back to rule-based responses
- All core functionality remains available

### Debug Steps
1. Check backend logs for error messages
2. Verify `.env` file has correct `HF_TOKEN`
3. Test token at [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
4. Restart backend server after token changes

## 📊 API Usage

### Request Format
```javascript
POST /api/ai/assistant
{
  "query": "Find me a PG under ₹6000 near Clement Town"
}
```

### Response Format
```javascript
{
  "message": "AI-generated response...",
  "recommendations": [...],
  "totalFound": 5,
  "studentProfile": {...},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔒 Security Notes

- Keep your Hugging Face token secure
- Never commit tokens to version control
- Use environment variables for token storage
- Rotate tokens regularly

## 💡 Tips for Better AI Responses

### Good Queries
- "Find me a PG under ₹6000 near Clement Town"
- "I need a vegetarian mess service"
- "Help me find compatible roommates"
- "What are the best PG areas in Dehradun?"

### System Context
The AI has access to:
- Available PG listings and locations
- Roommate profiles and preferences
- Mess services and food types
- User profile information (if authenticated)

## 🚀 Advanced Configuration

### Custom Models
To use a different model, update the model name in:
- `backend/controllers/aiController.js`
- `backend/server-mock.js`

### Prompt Engineering
Modify the system prompt in both files to customize AI behavior:
```javascript
const systemPrompt = `Your custom prompt here...`;
```

## 📈 Monitoring

### Logs to Watch
- Backend console for API errors
- Network tab for failed requests
- Hugging Face dashboard for usage

### Performance
- API calls are cached for better performance
- Fallback responses are instant
- No impact on core application functionality

## 🆘 Support

If you encounter issues:
1. Check this documentation first
2. Verify your token and permissions
3. Test with simple queries
4. Check backend logs for errors

---

**Note**: The AI integration is optional. The application works perfectly with fallback responses if the Hugging Face API is not configured.
