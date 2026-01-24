import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

// Common handle styles
const inputHandleStyle = { background: '#94a3b8', width: '8px', height: '8px' };
const outputHandleStyle = { background: '#94a3b8', width: '8px', height: '8px' };

const NodeContainer = ({ children, className = "" }) => (
    <div className={`px-4 py-3 shadow-lg rounded-xl border backdrop-blur-md min-w-[200px] text-center ${className}`}>
        {children}
    </div>
);

export const StartNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-slate-900/80 border-slate-700 text-white">
            <div className="font-bold tracking-wider text-sm">START</div>
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const CategoryNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-blue-950/60 border-blue-500/50 text-blue-100 min-w-[250px] relative">
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            <div className="font-semibold text-lg">{data.label}</div>
            <div className="text-xs text-blue-300 mt-1 uppercase tracking-widest">Branch</div>
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const RuleNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-slate-800/60 border-slate-600 text-slate-100 relative">
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            <div className="text-sm font-medium">{data.label}</div>
            {data.count && data.count > 1 && (
                <span className="absolute -top-2 -right-2 bg-slate-600 text-white text-xs font-bold px-2 py-0.5 rounded-full border border-slate-500 shadow-sm">
                    x{data.count}
                </span>
            )}
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const PassNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-emerald-950/40 border-emerald-500/50 text-emerald-100 relative">
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs">✓</div>
                <div className="text-sm font-medium">{data.label}</div>
            </div>
            {data.count && data.count > 1 && (
                <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-400 shadow-sm">
                    x{data.count}
                </span>
            )}
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const FailNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-red-950/40 border-red-500/50 text-red-100 relative">
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-xs">✗</div>
                <div className="text-sm font-medium">{data.label}</div>
            </div>
            {data.count && data.count > 1 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full border border-red-400 shadow-sm">
                    x{data.count}
                </span>
            )}
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const WarningNode = memo(({ data }) => {
    return (
        <NodeContainer className="bg-amber-950/40 border-amber-500/50 text-amber-100 relative">
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">!</div>
                <div className="text-sm font-medium">{data.label}</div>
            </div>
            {data.count && data.count > 1 && (
                <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs font-bold px-2 py-0.5 rounded-full border border-amber-400 shadow-sm">
                    x{data.count}
                </span>
            )}
            <Handle type="source" position={Position.Bottom} style={outputHandleStyle} />
        </NodeContainer>
    );
});

export const ResultNode = memo(({ data }) => {
    const isApproved = data.label === 'APPROVED';
    const isRejected = data.label === 'REJECTED';

    let styles = "bg-slate-800 border-slate-600 text-slate-200";
    if (isApproved) styles = "bg-emerald-600 border-emerald-400 text-white shadow-emerald-500/20";
    if (isRejected) styles = "bg-red-600 border-red-400 text-white shadow-red-500/20";

    return (
        <NodeContainer className={`${styles} font-bold text-base py-4 relative`}>
            <Handle type="target" position={Position.Top} style={inputHandleStyle} />
            {data.label}
        </NodeContainer>
    );
});
