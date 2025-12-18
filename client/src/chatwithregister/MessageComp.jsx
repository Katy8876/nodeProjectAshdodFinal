import React from 'react'
import '../styles/messagecomp.css';

export const MessageComp = ({ message, style }) => {
    console.log("🔍 MessageComp rendering:", {
        username: message.username,
        hasMessage: !!message.message,
        hasImage: !!message.image,
        imageData: message.image ? {
            hasData: !!message.image.data,
            name: message.image.name,
            dataLength: message.image.data?.length
        } : null
    });
    
    const isMyMessage = style === 'mine';
    
   // מצב ההודעה (נשלחה/נקראה) עבור הודעות שלי
    const MessageStatus = () => {
        if (!isMyMessage) return null;       
        return (
            <span className="message-status-2v" >
                {/* Double check mark for delivered/read */}
                <svg width="16" height="9" viewBox="0 0 16 12" fill="currentColor">
                    <path d="M11.071.071l-5.071 5.071-2.071-2.071-1.414 1.414 3.485 3.485 6.485-6.485z"/>
                    <path d="M15.071.071l-5.071 5.071-2.071-2.071-1.414 1.414 3.485 3.485 6.485-6.485z" transform="translate(2 0)"/>
                </svg>
            </span>
        );
    };
    
    return (
        <div> 
            <h6>Message Comp: {message.id || 'No ID'}</h6>
        <div className={style}>
            
            {/* Username */}
            <div className="message-username" >
                {isMyMessage ? 'me' : message.username}
            </div>
            
            {/* Image content - SHOW THIS FIRST */}
            {message.image && message.image.data ? (
                <div className="message-image">
                    <img 
                        src={message.image.data} 
                        alt={message.image.name || 'Image'} 
                        style={{ maxWidth: '300px', borderRadius: '8px', cursor: 'pointer' }}
                        onClick={() => window.open(message.image.data, '_blank')}
                        onError={(e) => {
                            console.error("❌ Failed to load image:", message.image.name);
                            e.target.style.display = 'none';
                        }}
                        onLoad={() => {
                            console.log("✅ Image loaded successfully:", message.image.name);
                        }}
                    />
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        📎 {message.image.name}
                    </div>
                </div>
            ) : message.image ? (
                <div style={{ color: 'red', fontSize: '12px' }}>
                    ⚠️ Image data missing
                </div>
            ) : null}
            
            {/* Message content */}
            {message.message && (
                <div className="message-content">
                    {message.message}
                </div>
            )}
            
            {/* Time and status row */}
            <div className="message-time-status-div" >
                <span className="message-time-status-span" style={{ 
                    color: isMyMessage ?  'bold #e6e3faff' : '#8f0edaff',
                 }}>
                    {message.time ? 
                        `${message.time.hour.toString().padStart(2, '0')}:${message.time.minute.toString().padStart(2, '0')}` 
                        : new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
                    }
                </span>
                <MessageStatus />
            </div>
            
            {/* Message tail (WhatsApp-style pointer) */}
            <div className={`message-tail ${isMyMessage ? 'mine-tail' : 'foreign-tail'}`}></div>
        </div>
        </div>
    )
}
