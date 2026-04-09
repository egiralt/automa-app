import React from 'react';

interface KeywordCloudProps {
    src: string;
}

const KeywordCloud: React.FC<KeywordCloudProps> = ({ src }) => {
    if (!src) {
        return <div className="flex items-center justify-center h-full text-slate-500">No se pudo cargar la nube de keywords.</div>;
    }

    return (
        <div className="flex items-center justify-center p-4 min-h-[150px]">
            <img src={src} alt="Nube de Keywords" className="w-full h-auto max-w-md rounded-lg" />
        </div>
    );
};

export default KeywordCloud;