import React from 'react';

const iconMap: { [key: string]: React.ReactElement } = {
    instagram: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
    ),
    facebook: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>
    ),
    tiktok: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M12 12a4 4 0 1 0 4 4V8a8 8 0 1 1-8-8"></path>
        </svg>
    ),
    linkedin: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
            <rect x="2" y="9" width="4" height="12"></rect>
            <circle cx="4" cy="4" r="2"></circle>
        </svg>
    ),
    blog: (
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
        </svg>
    ),
    pinterest: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.168 6.737 9.47.07-.492.002-1.077-.123-1.617-.134-.57-.8-3.4-.8-3.4s-.204-.407-.204-.995c0-.93.54-1.625 1.21-1.625.568 0 .84.425.84 1.045 0 .633-.404 1.573-.612 2.454-.168.724.36 1.31.984 1.31 1.183 0 2.083-1.25 2.083-3.05 0-1.6-.967-2.73-2.185-2.73-1.5 0-2.39 1.12-2.39 2.47 0 .292.104.615.234.825.04.06.046.08.034.13l-.067.28c-.023.09-.08.11-.15.05-.51-.375-.83-.98-.83-1.645 0-1.28.98-2.58 2.9-2.58 1.54 0 2.72 1.1 2.72 2.65 0 1.58-.99 2.87-2.34 2.87-.47 0-.91-.24-.105-.51.24-.8.44-1.61.44-2.19 0-.58-.29-1.07-.88-1.07-.72 0-1.31.75-1.31 1.72 0 .63.22 1.07.22 1.07s-.9 3.8-1.08 4.45c-.3.9-.06 2.04.78 2.58.5.32 1.18.38 1.75.25 1.25-.28 2.2-1.12 2.62-2.18.16-.42.26-.88.26-1.37 0-1.87-.56-3.47-1.66-4.47" />
        </svg>
    )
};

const ChannelIcon: React.FC<{ channel: string }> = ({ channel }) => {
    const key = channel.toLowerCase();
    return iconMap[key] || (
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <circle cx="12" cy="12" r="10"></circle>
        </svg>
    );
};

export default ChannelIcon;