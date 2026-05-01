# Sign Language API Integration Guide

This translator now supports real sign language translation through API integration.

## How to Use

1. **Select Sign Language**: Choose "Sign Language (ASL)" from the dropdown
2. **Configure API Key**: An API key input field will appear
3. **Add Your API Key**: Enter your sign language translation API key
4. **Translate**: Click "Translate" to convert your message to sign language

## Supported Sign Language APIs

### Recommended Services

#### 1. **SignGlish** (Example Setup)
- **Website**: https://www.signglish.com/
- **API Documentation**: Check their developer portal
- **Endpoint**: `https://api.signglish.com/v1/translate`
- **Authentication**: Bearer token in Authorization header

#### 2. **ASL Cloud** (Alternative)
- Similar API-based structure for American Sign Language
- Contact provider for API access

#### 3. **Other Services**
- Any service that provides text-to-sign-language translation
- Ensure they have a REST API with JSON responses

## Configuration

To configure a different API endpoint:

1. Open `script.js`
2. Find the `SIGN_LANGUAGE_API_CONFIG` object (around line 12)
3. Update the `endpoint` URL to your service's API endpoint:

```javascript
const SIGN_LANGUAGE_API_CONFIG = {
  endpoint: 'https://your-api.com/v1/translate', // Update this
  timeout: 5000,
  fallbackEnabled: true,
};
```

## Expected API Response Format

The system supports multiple response formats:

### Format 1: Signs Array
```json
{
  "signs": [
    { "text": "HELLO", "emoji": "👋", "video": "url_to_video" },
    { "text": "HOW", "emoji": "🤔" }
  ]
}
```

### Format 2: Gloss
```json
{
  "gloss": [
    { "text": "HELLO", "emoji": "👋" },
    { "text": "HOW", "emoji": "🤔" }
  ]
}
```

### Format 3: Result Object
```json
{
  "result": {
    "gloss": ["HELLO", "HOW", "ARE", "YOU"]
  }
}
```

## Fallback System

If:
- No API key is provided
- The API times out
- The API returns an error

The system automatically falls back to the **local sign language dictionary** using emoji gestures.

## Testing Without an API Key

The system includes a local dictionary as a fallback. You can test the UI without an API key:

1. Select "Sign Language (ASL)"
2. Leave the API key field empty
3. Click "Translate"
4. The system will show the local emoji-based sign language representation

## Adding More Words to Local Dictionary

Edit the `signGestureSymbols` object in `script.js` to add more words:

```javascript
const signGestureSymbols = {
  HELLO: '👋',
  'THANK YOU': '🙏',
  // Add more signs here
  WATER: '💧',
  FRIEND: '👥',
};
```

## API Request Example

When you translate text, the system sends:

```bash
POST https://api.example.com/v1/translate
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "text": "How are you?",
  "sourceLanguage": "en",
  "targetLanguage": "asl"
}
```

## Status Messages

The system shows status messages:
- ✓ **Green**: Successfully translated with API
- 🔄 **Blue**: API is processing
- ⚠️ **Orange**: API key not configured (using local dictionary)
- ❌ **Red**: API error (using local dictionary as fallback)

## Troubleshooting

### "API Error: 401 Unauthorized"
- Check your API key is correct and valid
- Verify the API key hasn't expired

### "API Error: 404 Not Found"
- Verify the endpoint URL is correct
- Check API documentation for correct endpoint path

### "API Error: Timeout"
- The service took too long to respond
- Try again or check service status
- System falls back to local dictionary

### No API key field appears
- Make sure you selected "Sign Language (ASL)" from dropdown
- The field appears only when this option is selected

## Support

For issues with specific API services, contact their support directly.
For issues with the translator interface, check the browser console for error messages.
