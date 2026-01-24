import React, { useEffect } from 'react';
import { ReactFlow, useNodesState, useEdgesState, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { StartNode, RuleNode, PassNode, FailNode, WarningNode, ResultNode, CategoryNode } from './CustomNodes';

const nodeTypes = {
    start: StartNode,
    category: CategoryNode,
    rule: RuleNode,
    pass: PassNode,
    fail: FailNode,
    warning: WarningNode,
    result: ResultNode
};

const getLayoutedElements = (nodes, edges, direction = 'TB') => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // Adjust node dimensions for better layout
    const nodeWidth = 250;
    const nodeHeight = 100;

    dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 50 });

    nodes.forEach((node) => {
        // Categories can be wider
        const width = node.type === 'category' ? 300 : nodeWidth;
        dagreGraph.setNode(node.id, { width: width, height: nodeHeight });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        return {
            ...node,
            targetPosition: 'top',
            sourcePosition: 'bottom',
            position: {
                x: nodeWithPosition.x - nodeWidth / 2,
                y: nodeWithPosition.y - nodeHeight / 2,
            },
        };
    });

    return { nodes: layoutedNodes, edges };
};

export default function DecisionGraph({ trace, decision }) {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useEffect(() => {
        if (!trace && !decision) return;

        const initialNodes = [];
        const initialEdges = [];

        // 1. Create START Node
        initialNodes.push({
            id: 'start',
            type: 'start',
            position: { x: 0, y: 0 },
            data: { label: 'Start' }
        });

        // 2. Process Trace Data (Grouping & Deduplication)
        const groups = {};
        const generalRules = [];

        if (trace && trace.length > 0) {
            trace.forEach(step => {
                const match = step.match(/^\[(.*?)\]\s*(.*)/); // Match [CATEGORY] Rule Text
                if (match) {
                    const category = match[1];
                    const ruleText = match[2];
                    if (!groups[category]) groups[category] = {};

                    // Deduplication Logic
                    if (groups[category][ruleText]) {
                        groups[category][ruleText]++;
                    } else {
                        groups[category][ruleText] = 1;
                    }
                } else {
                    // Start of non-category rules
                    // Deduplicate general rules too
                    const existing = generalRules.find(r => r.text === step);
                    if (existing) {
                        existing.count++;
                    } else {
                        generalRules.push({ text: step, count: 1 });
                    }
                }
            });
        }

        // 3. Build Branch Nodes & Children
        let previousNodeId = 'start';

        Object.keys(groups).forEach((category, idx) => {
            const categoryId = `cat-${category}`;

            // Branch Node
            initialNodes.push({
                id: categoryId,
                type: 'category',
                position: { x: 0, y: 0 },
                data: { label: category }
            });

            // Connect Start -> Branch
            initialEdges.push({
                id: `e-start-${categoryId}`,
                source: 'start',
                target: categoryId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#3b82f6', strokeWidth: 2 }
            });

            // Rules within this Branch
            Object.entries(groups[category]).forEach(([ruleText, count], ruleIdx) => {
                const nodeId = `rule-${category}-${ruleIdx}`;

                let type = 'rule';
                const lowerStep = ruleText.toLowerCase();
                if (lowerStep.includes('fail') || lowerStep.includes('shortage') || lowerStep.includes('critical') || lowerStep.includes('rejected')) type = 'fail';
                else if (lowerStep.includes('excellent') || lowerStep.includes('superior') || lowerStep.includes('approved') || lowerStep.includes('met')) type = 'pass';
                else if (lowerStep.includes('warning')) type = 'warning';

                initialNodes.push({
                    id: nodeId,
                    type: type,
                    position: { x: 0, y: 0 },
                    data: { label: ruleText, count: count }
                });

                // Connect Branch -> Rule
                initialEdges.push({
                    id: `e-${categoryId}-${nodeId}`,
                    source: categoryId,
                    target: nodeId,
                    type: 'smoothstep',
                    animated: false,
                    style: { stroke: '#64748b' }
                });
            });
        });

        // 4. Handle General Rules (No Category)
        generalRules.forEach((rule, idx) => {
            const nodeId = `gen-${idx}`;

            let type = 'rule';
            const lowerStep = rule.text.toLowerCase();
            if (lowerStep.includes('fail') || lowerStep.includes('shortage') || lowerStep.includes('critical') || lowerStep.includes('rejected')) type = 'fail';
            else if (lowerStep.includes('excellent') || lowerStep.includes('superior') || lowerStep.includes('approved') || lowerStep.includes('met')) type = 'pass';
            else if (lowerStep.includes('warning')) type = 'warning';

            initialNodes.push({
                id: nodeId,
                type: type,
                position: { x: 0, y: 0 },
                data: { label: rule.text, count: rule.count }
            });

            // Connect Start -> General Rule (as a fallback or separate flow)
            // Or connect from LAST category? No, parallel is better.
            initialEdges.push({
                id: `e-start-${nodeId}`,
                source: 'start',
                target: nodeId,
                type: 'smoothstep',
                animated: false,
                style: { stroke: '#64748b' }
            });
        });

        // 5. RESULT Node (Connect to all branches? Or just float at bottom?)
        // In a true tree, everything should converge or just end. 
        // Let's create a Result node but maybe layout handles it. 
        // Actually, let's NOT connect result to everything to avoid a mess.
        // Let's put result at the vey bottom.

        // Option: Don't show result in graph if it connects to 50 nodes. 
        // Or connect Start -> Result if no rules? 
        // For now, let's omit Result node connectivity or connect it to the Start if empty, 
        // to avoid "spiderweb" effect. The Dashboard header already shows "Approved/Rejected".

        // Let's add it as a standalone node at the bottom if needed, or skip it.
        // The user complained about "huge stack". This is a tree now.

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            initialNodes,
            initialEdges
        );

        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
    }, [trace, decision, setNodes, setEdges]);

    return (
        <div style={{ width: '100%', height: '500px' }} className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                fitView
                minZoom={0.2}
                maxZoom={1.5}
                className="bg-slate-950"
            >
                <Background color="#1e293b" gap={16} />
                <MiniMap
                    style={{ height: 100, width: 150 }}
                    zoomable
                    pannable
                    nodeColor={(node) => {
                        switch (node.type) {
                            case 'pass': return '#10b981';
                            case 'fail': return '#ef4444';
                            case 'start': return '#fff';
                            case 'category': return '#3b82f6';
                            default: return '#64748b';
                        }
                    }}
                    className="bg-slate-900 border border-slate-800 text-transparent rounded-lg"
                    maskColor="rgba(15, 23, 42, 0.7)"
                />
            </ReactFlow>
        </div>
    );
}
