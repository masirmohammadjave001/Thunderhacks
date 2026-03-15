// ============================================================
// DEBUG GUIDE FOR CHATBOT PROTOTYPE
// ============================================================

// If the chat is not responding, follow these steps:

// 1. OPEN BROWSER CONSOLE
//    - Press F12 to open Developer Tools
//    - Click the "Console" tab
//    - Clear any existing logs (Ctrl+L or Cmd+K)

// 2. SEND A TEST MESSAGE
//    - Click the floating 🎓 button to open the widget
//    - Type a simple question like "What scholarships?"
//    - Click Send or press Enter
//    - Watch the console

// 3. LOOK FOR THESE LOG SEQUENCES:
//    a) "[ChatWidget:sendMessage] What scholarships?" 
//       → Message handler was called ✓
//    
//    b) "[ChatWidget:processing] Starting processQuestionDetailed"
//       → Processing started ✓
//    
//    c) "[chatbot:processQuestionDetailed] Processing: What scholarships?"
//       → Question processing started ✓
//    
//    d) "[chatbot:intentDetected] scholarship high"
//       → Detected scholarship intent ✓
//    
//    e) "[chatbot:pdfEvidence] Found 0 results"
//       → PDF search complete (0 = no docs loaded, which is normal) ✓
//    
//    f) "[chatbot:algomaEvidence] Found 2 results"
//       → Algoma evidence search complete ✓
//    
//    g) "[chatbot:answerGenerated] Length 485"
//       → Answer built successfully ✓
//    
//    h) "[ChatWidget:processing] Got result, intent: scholarship"
//       → Result received and added to messages ✓

// 4. IF YOU SEE AN ERROR:
//    - Red text in console means an exception was thrown
//    - Copy the error message and share it
//    - Look at which step failed (count from the sequence above)

// 5. IF NO LOGS APPEAR AT ALL:
//    - The sendMessage function isn't being called
//    - Check if the Send button is clickable
//    - Check if there's a JavaScript error preventing the click handler

// 6. TEST WITH SAMPLE DATA:
//    - Click "Load Transcript" button in the left panel
//    - Then ask "What scholarships do I qualify for?"
//    - You should see pdfEvidence: Found 1 or more results
//    - The message should include "Proof from your document" section

// ============================================================
