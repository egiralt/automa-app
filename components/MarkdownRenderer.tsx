import React from 'react';

interface MarkdownRendererProps {
    content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
    const lines = content.split('\n');
    const elements = [];
    let listItems: string[] = [];
    let inList = false;

    const renderInline = (text: string) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    };

    const flushList = () => {
        if (inList && listItems.length > 0) {
            elements.push(
                <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1">
                    {listItems.map((item, i) => (
                        <li key={i} dangerouslySetInnerHTML={{ __html: renderInline(item) }} />
                    ))}
                </ul>
            );
        }
        listItems = [];
        inList = false;
    };

    lines.forEach((line, index) => {
        const trimmedLine = line.trim();

        // Check for list items first
        if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
            if (!inList) {
                // If we were not in a list before, flush anything that was pending (e.g., a paragraph)
                // This case is less likely with line-by-line parsing but is good practice.
            }
            inList = true;
            listItems.push(trimmedLine.substring(2).trim());
        } else {
            // If it's not a list item, the current list (if any) has ended.
            flushList();

            // Now process other block elements
            if (trimmedLine.startsWith('#### ')) {
                elements.push(<h4 key={index} className="text-lg font-semibold" dangerouslySetInnerHTML={{ __html: renderInline(trimmedLine.substring(5)) }} />);
            } else if (trimmedLine.startsWith('### ')) {
                elements.push(<h3 key={index} className="text-xl font-bold" dangerouslySetInnerHTML={{ __html: renderInline(trimmedLine.substring(4)) }} />);
            } else if (trimmedLine.startsWith('## ')) {
                elements.push(<h2 key={index} className="text-2xl font-bold border-b border-slate-700 pb-2 mb-2" dangerouslySetInnerHTML={{ __html: renderInline(trimmedLine.substring(3)) }} />);
            } else if (trimmedLine.startsWith('# ')) {
                elements.push(<h1 key={index} className="text-3xl font-extrabold border-b border-slate-600 pb-2 mb-4" dangerouslySetInnerHTML={{ __html: renderInline(trimmedLine.substring(2)) }} />);
            } else if (trimmedLine.length > 0) {
                elements.push(<p key={index} className="leading-relaxed" dangerouslySetInnerHTML={{ __html: renderInline(line) }} />);
            }
            // Empty lines are handled implicitly by flushing the list
        }
    });

    flushList(); // Flush any remaining list items at the end of the content

    return (
        <div className="prose prose-sm prose-invert max-w-none text-slate-300 space-y-4">
            {elements}
        </div>
    );
};

export default MarkdownRenderer;
