'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
    ReactFlow,
    addEdge,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    Connection,
    Node,
    Edge,
    BackgroundVariant,
    Position,
    useReactFlow,
    SelectionMode,
    useViewport,
    NodeProps,
    Handle,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
 // simple props start
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

let nodeId = 0;

type HistoryState = {
    nodes: Node[];
    edges: Edge[];
};

type DialogueChoice = {
    text: string;
    setFlag: string;
    unsetFlag: string;
};

type Dialogue = {
    speakers: string[];
    speakerSprite: string[];
    text: string;
    background: string;
    choices: DialogueChoice[];
};

type SceneData = {
    sceneName: string;
    dialogues: Dialogue[];
    enterFlags: string[];
    updateFlags: string[];
    exitFlags: string[];
    priority: number;
    giveItems: string[];
    eventScene: string;
};

type SceneNodeData = {
    onChange?: (id: string, field: string, value: any) => void;
    sceneData?: Partial<SceneData> | undefined;
};

const defaultSceneData: SceneData = {
    sceneName: '',
    dialogues: [],
    enterFlags: [],
    updateFlags: [],
    exitFlags: [],
    priority: 0,
    giveItems: [],
    eventScene: '',
};

function isSceneData(val: any): val is SceneData {
    if (!val || typeof val !== 'object') return false;
    const v = val as Partial<SceneData>;
    return typeof v.sceneName === 'string'
        && Array.isArray(v.dialogues)
        && Array.isArray(v.enterFlags)
        && Array.isArray(v.updateFlags)
        && Array.isArray(v.exitFlags)
        && typeof v.priority === 'number'
        && Array.isArray(v.giveItems)
        && typeof v.eventScene === 'string';
}
// simple props end
// definition of props in abstract component (but it is not really a component in the react sense REMEMBER)
function SceneNode({ data, id }: NodeProps) {
    const nodeData = data as SceneNodeData;

    const [collapsed, setCollapsed] = useState({
        dialogues: false,
        flags: false,
        items: false,
    });

    const [dialogueCollapsed, setDialogueCollapsed] = useState<{ [key: number]: boolean }>({});

    const updateNodeData = useCallback((field: string, value: any) => {
        nodeData.onChange?.(String(id), field, value);
    }, [id, nodeData]);

    const sceneData: SceneData = isSceneData(nodeData.sceneData) ? nodeData.sceneData : defaultSceneData;

    const toggleSection = useCallback((section: 'dialogues' | 'flags' | 'items', e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
    }, []);

    const toggleDialogue = useCallback((index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setDialogueCollapsed(prev => ({ ...prev, [index]: !prev[index] }));
    }, []);

    const addDialogue = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const newDialogues = [...sceneData.dialogues, {
            speakers: [''],
            speakerSprite: [''],
            text: '',
            background: '',
            choices: [],
        }];
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const removeDialogue = (index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const newDialogues = sceneData.dialogues.filter((_, i) => i !== index);
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const updateDialogue = (index: number, field: string, value: any) => {
        const newDialogues = [...sceneData.dialogues];
        newDialogues[index] = { ...newDialogues[index], [field]: value };
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const addChoice = (dialogueIndex: number, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const newDialogues = [...sceneData.dialogues];
        newDialogues[dialogueIndex].choices = [
            ...newDialogues[dialogueIndex].choices,
            { text: '', setFlag: '', unsetFlag: '' }
        ];
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const removeChoice = (dialogueIndex: number, choiceIndex: number, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const newDialogues = [...sceneData.dialogues];
        newDialogues[dialogueIndex].choices = newDialogues[dialogueIndex].choices.filter((_, i) => i !== choiceIndex);
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const updateChoice = (dialogueIndex: number, choiceIndex: number, field: string, value: string) => {
        const newDialogues = [...sceneData.dialogues];
        newDialogues[dialogueIndex].choices[choiceIndex] = {
            ...newDialogues[dialogueIndex].choices[choiceIndex],
            [field]: value
        };
        updateNodeData('sceneData', { ...sceneData, dialogues: newDialogues });
    };

    const addArrayItem = (field: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const current = (sceneData[field as keyof SceneData] as string[]) || [];
        updateNodeData('sceneData', { ...sceneData, [field]: [...current, ''] });
    };

    const removeArrayItem = (field: string, index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        const current = (sceneData[field as keyof SceneData] as string[]) || [];
        updateNodeData('sceneData', { ...sceneData, [field]: current.filter((_, i) => i !== index) });
    };

    const updateArrayItem = (field: string, index: number, value: string) => {
        const current = [...((sceneData[field as keyof SceneData] as string[]) || [])];
        current[index] = value;
        updateNodeData('sceneData', { ...sceneData, [field]: current });
    };

    return (
        <div style={{ minWidth: '300px', maxWidth: '400px' }}>
            <Handle type="target" position={Position.Left} />

            <div style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '11px', color: '#8899aa', display: 'block', marginBottom: '4px' }}>
                    Scene Name
                </label>
                <input
                    type="text"
                    value={sceneData.sceneName}
                    onChange={(e) => updateNodeData('sceneData', { ...sceneData, sceneName: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '6px 8px',
                        background: '#0a0e27',
                        border: '1px solid #0f3460',
                        borderRadius: '4px',
                        color: '#ffffff',
                        fontSize: '12px',
                    }}
                    placeholder="Enter scene name"
                />
            </div>

            <div style={{ marginBottom: '8px', borderTop: '1px solid #0f3460', paddingTop: '8px' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '8px',
                        userSelect: 'none'
                    }}
                >
                    <label
                        style={{
                            fontSize: '12px',
                            color: '#00d9ff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            flex: 1
                        }}
                        onClick={(e) => toggleSection('dialogues', e)}
                    >
                        {collapsed.dialogues ? '▶' : '▼'} Dialogues ({sceneData.dialogues.length})
                    </label>
                    <button
                        onClick={addDialogue}
                        style={{
                            background: '#00d9ff',
                            color: '#0a0e27',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            fontWeight: '600',
                        }}
                    >
                        + Add
                    </button>
                </div>

                {!collapsed.dialogues && sceneData.dialogues.map((dialogue, dIdx) => (
                    <div key={dIdx} style={{ marginBottom: '8px', padding: '8px', background: '#0a0e27', borderRadius: '4px', border: '1px solid #0f3460' }}>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '6px',
                                userSelect: 'none'
                            }}
                        >
                            <span
                                style={{
                                    fontSize: '11px',
                                    color: '#00d9ff',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    flex: 1
                                }}
                                onClick={(e) => toggleDialogue(dIdx, e)}
                            >
                                {dialogueCollapsed[dIdx] ? '▶' : '▼'} Dialogue {dIdx + 1}
                            </span>
                            <button
                                onClick={(e) => removeDialogue(dIdx, e)}
                                style={{
                                    background: '#ff4444',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '2px 6px',
                                    borderRadius: '3px',
                                    fontSize: '10px',
                                    cursor: 'pointer',
                                }}
                            >
                                Remove
                            </button>
                        </div>

                        {!dialogueCollapsed[dIdx] && (
                            <>
                                <div style={{ marginBottom: '6px' }}>
                                    <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Speakers</label>
                                    {dialogue.speakers.map((speaker, sIdx) => (
                                        <div key={sIdx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                            <input
                                                type="text"
                                                value={speaker}
                                                onChange={(e) => {
                                                    const newSpeakers = [...dialogue.speakers];
                                                    newSpeakers[sIdx] = e.target.value;
                                                    updateDialogue(dIdx, 'speakers', newSpeakers);
                                                }}
                                                style={{
                                                    flex: 1,
                                                    padding: '4px 6px',
                                                    background: '#16213e',
                                                    border: '1px solid #0f3460',
                                                    borderRadius: '3px',
                                                    color: '#ffffff',
                                                    fontSize: '11px',
                                                }}
                                                placeholder="Speaker name"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const newSpeakers = dialogue.speakers.filter((_, i) => i !== sIdx);
                                                    updateDialogue(dIdx, 'speakers', newSpeakers);
                                                }}
                                                style={{
                                                    background: '#ff4444',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    padding: '4px 8px',
                                                    borderRadius: '3px',
                                                    fontSize: '10px',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            updateDialogue(dIdx, 'speakers', [...dialogue.speakers, '']);
                                        }}
                                        style={{
                                            background: '#0f3460',
                                            color: '#00d9ff',
                                            border: '1px solid #00d9ff',
                                            padding: '3px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                            marginTop: '3px',
                                        }}
                                    >
                                        + Speaker
                                    </button>
                                </div>

                                <div style={{ marginBottom: '6px' }}>
                                    <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Speaker Sprites</label>
                                    {dialogue.speakerSprite.map((sprite, sIdx) => (
                                        <div key={sIdx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                            <input
                                                type="text"
                                                value={sprite}
                                                onChange={(e) => {
                                                    const newSprites = [...dialogue.speakerSprite];
                                                    newSprites[sIdx] = e.target.value;
                                                    updateDialogue(dIdx, 'speakerSprite', newSprites);
                                                }}
                                                style={{
                                                    flex: 1,
                                                    padding: '4px 6px',
                                                    background: '#16213e',
                                                    border: '1px solid #0f3460',
                                                    borderRadius: '3px',
                                                    color: '#ffffff',
                                                    fontSize: '11px',
                                                }}
                                                placeholder="Sprite path"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const newSprites = dialogue.speakerSprite.filter((_, i) => i !== sIdx);
                                                    updateDialogue(dIdx, 'speakerSprite', newSprites);
                                                }}
                                                style={{
                                                    background: '#ff4444',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    padding: '4px 8px',
                                                    borderRadius: '3px',
                                                    fontSize: '10px',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            updateDialogue(dIdx, 'speakerSprite', [...dialogue.speakerSprite, '']);
                                        }}
                                        style={{
                                            background: '#0f3460',
                                            color: '#00d9ff',
                                            border: '1px solid #00d9ff',
                                            padding: '3px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                            marginTop: '3px',
                                        }}
                                    >
                                        + Sprite
                                    </button>
                                </div>

                                <div style={{ marginBottom: '6px' }}>
                                    <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Text</label>
                                    <textarea
                                        value={dialogue.text}
                                        onChange={(e) => updateDialogue(dIdx, 'text', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '4px 6px',
                                            background: '#16213e',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                            minHeight: '50px',
                                            resize: 'vertical',
                                        }}
                                        placeholder="Dialogue text"
                                    />
                                </div>

                                <div style={{ marginBottom: '6px' }}>
                                    <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Background</label>
                                    <input
                                        type="text"
                                        value={dialogue.background}
                                        onChange={(e) => updateDialogue(dIdx, 'background', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '4px 6px',
                                            background: '#16213e',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                        }}
                                        placeholder="Background path"
                                    />
                                </div>

                                <div style={{ marginBottom: '6px' }}>
                                    <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>
                                        Choices ({dialogue.choices.length})
                                    </label>
                                    {dialogue.choices.map((choice, cIdx) => (
                                        <div key={cIdx} style={{ padding: '6px', background: '#16213e', borderRadius: '3px', marginBottom: '4px', border: '1px solid #0f3460' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ fontSize: '10px', color: '#00d9ff' }}>Choice {cIdx + 1}</span>
                                                <button
                                                    onClick={(e) => removeChoice(dIdx, cIdx, e)}
                                                    style={{
                                                        background: '#ff4444',
                                                        color: '#ffffff',
                                                        border: 'none',
                                                        padding: '2px 6px',
                                                        borderRadius: '3px',
                                                        fontSize: '9px',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                            <input
                                                type="text"
                                                value={choice.text}
                                                onChange={(e) => updateChoice(dIdx, cIdx, 'text', e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '3px 5px',
                                                    background: '#0a0e27',
                                                    border: '1px solid #0f3460',
                                                    borderRadius: '3px',
                                                    color: '#ffffff',
                                                    fontSize: '10px',
                                                    marginBottom: '3px',
                                                }}
                                                placeholder="Choice text"
                                            />
                                            <input
                                                type="text"
                                                value={choice.setFlag}
                                                onChange={(e) => updateChoice(dIdx, cIdx, 'setFlag', e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '3px 5px',
                                                    background: '#0a0e27',
                                                    border: '1px solid #0f3460',
                                                    borderRadius: '3px',
                                                    color: '#ffffff',
                                                    fontSize: '10px',
                                                    marginBottom: '3px',
                                                }}
                                                placeholder="Set flag"
                                            />
                                            <input
                                                type="text"
                                                value={choice.unsetFlag}
                                                onChange={(e) => updateChoice(dIdx, cIdx, 'unsetFlag', e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '3px 5px',
                                                    background: '#0a0e27',
                                                    border: '1px solid #0f3460',
                                                    borderRadius: '3px',
                                                    color: '#ffffff',
                                                    fontSize: '10px',
                                                }}
                                                placeholder="Unset flag"
                                            />
                                        </div>
                                    ))}
                                    <button
                                        onClick={(e) => addChoice(dIdx, e)}
                                        style={{
                                            background: '#0f3460',
                                            color: '#00d9ff',
                                            border: '1px solid #00d9ff',
                                            padding: '3px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                            marginTop: '3px',
                                        }}
                                    >
                                        + Choice
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ marginBottom: '8px', borderTop: '1px solid #0f3460', paddingTop: '8px' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '8px',
                        userSelect: 'none'
                    }}
                >
                    <label
                        style={{
                            fontSize: '12px',
                            color: '#00d9ff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            flex: 1
                        }}
                        onClick={(e) => toggleSection('flags', e)}
                    >
                        {collapsed.flags ? '▶' : '▼'} Flags & Priority
                    </label>
                </div>

                {!collapsed.flags && (
                    <>
                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Enter Flags</label>
                            {sceneData.enterFlags.map((flag, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                    <input
                                        type="text"
                                        value={flag}
                                        onChange={(e) => updateArrayItem('enterFlags', idx, e.target.value)}
                                        style={{
                                            flex: 1,
                                            padding: '4px 6px',
                                            background: '#0a0e27',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                        }}
                                        placeholder="Flag name"
                                    />
                                    <button
                                        onClick={(e) => removeArrayItem('enterFlags', idx, e)}
                                        style={{
                                            background: '#ff4444',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '4px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={(e) => addArrayItem('enterFlags', e)}
                                style={{
                                    background: '#0f3460',
                                    color: '#00d9ff',
                                    border: '1px solid #00d9ff',
                                    padding: '3px 8px',
                                    borderRadius: '3px',
                                    fontSize: '10px',
                                    cursor: 'pointer',
                                }}
                            >
                                + Enter Flag
                            </button>
                        </div>

                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Update Flags</label>
                            {sceneData.updateFlags.map((flag, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                    <input
                                        type="text"
                                        value={flag}
                                        onChange={(e) => updateArrayItem('updateFlags', idx, e.target.value)}
                                        style={{
                                            flex: 1,
                                            padding: '4px 6px',
                                            background: '#0a0e27',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                        }}
                                        placeholder="Flag name"
                                    />
                                    <button
                                        onClick={(e) => removeArrayItem('updateFlags', idx, e)}
                                        style={{
                                            background: '#ff4444',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '4px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={(e) => addArrayItem('updateFlags', e)}
                                style={{
                                    background: '#0f3460',
                                    color: '#00d9ff',
                                    border: '1px solid #00d9ff',
                                    padding: '3px 8px',
                                    borderRadius: '3px',
                                    fontSize: '10px',
                                    cursor: 'pointer',
                                }}
                            >
                                + Update Flag
                            </button>
                        </div>

                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Exit Flags</label>
                            {sceneData.exitFlags.map((flag, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                    <input
                                        type="text"
                                        value={flag}
                                        onChange={(e) => updateArrayItem('exitFlags', idx, e.target.value)}
                                        style={{
                                            flex: 1,
                                            padding: '4px 6px',
                                            background: '#0a0e27',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                        }}
                                        placeholder="Flag name"
                                    />
                                    <button
                                        onClick={(e) => removeArrayItem('exitFlags', idx, e)}
                                        style={{
                                            background: '#ff4444',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '4px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={(e) => addArrayItem('exitFlags', e)}
                                style={{
                                    background: '#0f3460',
                                    color: '#00d9ff',
                                    border: '1px solid #00d9ff',
                                    padding: '3px 8px',
                                    borderRadius: '3px',
                                    fontSize: '10px',
                                    cursor: 'pointer',
                                }}
                            >
                                + Exit Flag
                            </button>
                        </div>

                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Priority</label>
                            <input
                                type="number"
                                value={sceneData.priority}
                                onChange={(e) => updateNodeData('sceneData', { ...sceneData, priority: parseInt(e.target.value) || 0 })}
                                style={{
                                    width: '100%',
                                    padding: '4px 6px',
                                    background: '#0a0e27',
                                    border: '1px solid #0f3460',
                                    borderRadius: '3px',
                                    color: '#ffffff',
                                    fontSize: '11px',
                                }}
                                placeholder="0"
                            />
                        </div>
                    </>
                )}
            </div>

            <div style={{ marginBottom: '8px', borderTop: '1px solid #0f3460', paddingTop: '8px' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '8px',
                        userSelect: 'none'
                    }}
                >
                    <label
                        style={{
                            fontSize: '12px',
                            color: '#00d9ff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            flex: 1
                        }}
                        onClick={(e) => toggleSection('items', e)}
                    >
                        {collapsed.items ? '▶' : '▼'} Items & Event
                    </label>
                </div>

                {!collapsed.items && (
                    <>
                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Give Items</label>
                            {sceneData.giveItems.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) => updateArrayItem('giveItems', idx, e.target.value)}
                                        style={{
                                            flex: 1,
                                            padding: '4px 6px',
                                            background: '#0a0e27',
                                            border: '1px solid #0f3460',
                                            borderRadius: '3px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                        }}
                                        placeholder="Item name"
                                    />
                                    <button
                                        onClick={(e) => removeArrayItem('giveItems', idx, e)}
                                        style={{
                                            background: '#ff4444',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '4px 8px',
                                            borderRadius: '3px',
                                            fontSize: '10px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={(e) => addArrayItem('giveItems', e)}
                                style={{
                                    background: '#0f3460',
                                    color: '#00d9ff',
                                    border: '1px solid #00d9ff',
                                    padding: '3px 8px',
                                    borderRadius: '3px',
                                    fontSize: '10px',
                                    cursor: 'pointer',
                                }}
                            >
                                + Item
                            </button>
                        </div>

                        <div style={{ marginBottom: '6px' }}>
                            <label style={{ fontSize: '10px', color: '#8899aa', display: 'block', marginBottom: '3px' }}>Event Scene</label>
                            <input
                                type="text"
                                value={sceneData.eventScene}
                                onChange={(e) => updateNodeData('sceneData', { ...sceneData, eventScene: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '4px 6px',
                                    background: '#0a0e27',
                                    border: '1px solid #0f3460',
                                    borderRadius: '3px',
                                    color: '#ffffff',
                                    fontSize: '11px',
                                }}
                                placeholder="Event scene name"
                            />
                        </div>
                    </>
                )}
            </div>

            <Handle type="source" position={Position.Right} />
        </div>
    );
}

const nodeTypes = {
    sceneNode: SceneNode,
};

// Canvas bullshit, essentially a grabbing all the shit above putting it down graphically
export default function FlowCanvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const { screenToFlowPosition } = useReactFlow();
    const { x: viewX, y: viewY, zoom } = useViewport();
    const [clipboard, setClipboard] = useState<{ nodes: Node[], edges: Edge[] } | null>(null);

    const [history, setHistory] = useState<HistoryState[]>([{ nodes: [], edges: [] }]);
    const [historyIndex, setHistoryIndex] = useState(0);

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    );

    const saveToHistory = useCallback(() => {
        setHistory(prev => {
            const newHistory = prev.slice(0, historyIndex + 1);
            newHistory.push({ nodes: [...nodes], edges: [...edges] });
            if (newHistory.length > 50) {
                newHistory.shift();
                return newHistory;
            }
            return newHistory;
        });
        setHistoryIndex(prev => Math.min(prev + 1, 49));
    }, [nodes, edges, historyIndex]);
    // stolen from https://github.com/wbkd/react-flow/issues/1006#issuecomment-726252526
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (nodes.length > 0 || edges.length > 0) {
                const lastState = history[historyIndex];
                const hasChanged =
                    JSON.stringify(lastState.nodes) !== JSON.stringify(nodes) ||
                    JSON.stringify(lastState.edges) !== JSON.stringify(edges);

                if (hasChanged) {
                    saveToHistory();
                }
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [nodes, edges]);

    const handleNodeDataChange = useCallback((nodeId: string, field: string, value: any) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === nodeId) {
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            [field]: value,
                        },
                    };
                }
                return node;
            })
        );
    }, [setNodes]);
    // params for summoning new nodes
    const addNode = useCallback(() => {
        const viewportCenter = screenToFlowPosition({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
        });

        const newNode: Node = {
            id: `node-${nodeId++}`,
            type: 'sceneNode',
            position: viewportCenter,
            data: {
                label: `Scene ${nodeId}`,
                onChange: handleNodeDataChange,
                sceneData: {
                    sceneName: '',
                    dialogues: [],
                    enterFlags: [],
                    updateFlags: [],
                    exitFlags: [],
                    priority: 0,
                    giveItems: [],
                    eventScene: '',
                }
            },
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        };

        setNodes((nds) => [...nds, newNode]);
    }, [setNodes, screenToFlowPosition, handleNodeDataChange]);
    // retrieval func made by AI
    const getSelectedElements = useCallback(() => {
        const selectedNodes = nodes.filter(node => node.selected);
        const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
        const selectedEdges = edges.filter(edge =>
            selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
        );
        return { selectedNodes, selectedEdges };
    }, [nodes, edges]);
    // copy
    const handleCopy = useCallback(() => {
        const { selectedNodes, selectedEdges } = getSelectedElements();
        if (selectedNodes.length > 0) {
            setClipboard({ nodes: selectedNodes, edges: selectedEdges });
        }
    }, [getSelectedElements]);
    // cut
    const handleCut = useCallback(() => {
        const { selectedNodes, selectedEdges } = getSelectedElements();
        if (selectedNodes.length > 0) {
            setClipboard({ nodes: selectedNodes, edges: selectedEdges });
            const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
            setNodes(nds => nds.filter(node => !selectedNodeIds.has(node.id)));
            setEdges(eds => eds.filter(edge =>
                !selectedNodeIds.has(edge.source) && !selectedNodeIds.has(edge.target)
            ));
        }
    }, [getSelectedElements, setNodes, setEdges]);
    // paste
    const handlePaste = useCallback((event?: MouseEvent) => {
        if (!clipboard) return;

        const viewportCenter = screenToFlowPosition({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
        });

        const clipboardBounds = clipboard.nodes.reduce(
            (acc, node) => ({
                minX: Math.min(acc.minX, node.position.x),
                maxX: Math.max(acc.maxX, node.position.x),
                minY: Math.min(acc.minY, node.position.y),
                maxY: Math.max(acc.maxY, node.position.y),
            }),
            { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
        );

        const clipboardCenter = {
            x: (clipboardBounds.minX + clipboardBounds.maxX) / 2,
            y: (clipboardBounds.minY + clipboardBounds.maxY) / 2,
        };

        const idMapping: { [key: string]: string } = {};

        const newNodes = clipboard.nodes.map(node => {
            const newId = `node-${nodeId++}`;
            idMapping[node.id] = newId;

            const offsetX = node.position.x - clipboardCenter.x;
            const offsetY = node.position.y - clipboardCenter.y;

            return {
                ...node,
                id: newId,
                position: {
                    x: viewportCenter.x + offsetX,
                    y: viewportCenter.y + offsetY,
                },
                data: {
                    ...node.data,
                    onChange: handleNodeDataChange,
                },
                selected: true,
            };
        });

        const newEdges = clipboard.edges.map(edge => ({
            ...edge,
            id: `${idMapping[edge.source]}-${idMapping[edge.target]}`,
            source: idMapping[edge.source],
            target: idMapping[edge.target],
            selected: false,
        }));

        setNodes(nds => [...nds.map(n => ({ ...n, selected: false })), ...newNodes]);
        setEdges(eds => [...eds.map(e => ({ ...e, selected: false })), ...newEdges]);
    }, [clipboard, setNodes, setEdges, screenToFlowPosition, handleNodeDataChange]);

    // Delte
    const handleDelete = useCallback(() => {
        const { selectedNodes } = getSelectedElements();
        if (selectedNodes.length > 0) {
            const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
            setNodes(nds => nds.filter(node => !selectedNodeIds.has(node.id)));
            setEdges(eds => eds.filter(edge =>
                !selectedNodeIds.has(edge.source) && !selectedNodeIds.has(edge.target)
            ));
        }
    }, [getSelectedElements, setNodes, setEdges]);

    // Undo
    const handleUndo = useCallback(() => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            const prevState = history[newIndex];
            setNodes(prevState.nodes.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    onChange: handleNodeDataChange,
                }
            })));
            setEdges(prevState.edges);
            setHistoryIndex(newIndex);
        }
    }, [history, historyIndex, setNodes, setEdges, handleNodeDataChange]);

    // Redo
    const handleRedo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            const nextState = history[newIndex];
            setNodes(nextState.nodes.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    onChange: handleNodeDataChange,
                }
            })));
            setEdges(nextState.edges);
            setHistoryIndex(newIndex);
        }
    }, [history, historyIndex, setNodes, setEdges, handleNodeDataChange]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Check if user is typing in an input field
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
                return;
            }

            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
            const modifier = isMac ? event.metaKey : event.ctrlKey;

            // Undo: Ctrl+Z / Cmd+Z
            if (modifier && event.key === 'z' && !event.shiftKey) {
                event.preventDefault();
                handleUndo();
            }
            // Redo: Ctrl+Shift+Z / Cmd+Shift+Z or Ctrl+Y / Cmd+Y
            else if ((modifier && event.shiftKey && event.key === 'z') || (modifier && event.key === 'y')) {
                event.preventDefault();
                handleRedo();
            }
            // Copy: Ctrl+C / Cmd+C
            else if (modifier && event.key === 'c') {
                event.preventDefault();
                handleCopy();
            }
            // Cut: Ctrl+X / Cmd+X
            else if (modifier && event.key === 'x') {
                event.preventDefault();
                handleCut();
            }
            // Paste: Ctrl+V / Cmd+V
            else if (modifier && event.key === 'v') {
                event.preventDefault();
                handlePaste();
            }
            // Delete: Delete or Backspace
            else if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                handleDelete();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleCopy, handleCut, handlePaste, handleDelete, handleUndo, handleRedo]);
    // This shit sucks, do not touch or I will kill you. There is so many programmer rights violations in here that you might as well call me mark zuckerberg.
    return (
        <div style={{ width: '100vw', height: '100vh', background: '#1a1a2e' }}>
            <div
                style={{
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    zIndex: 10,
                    background: '#16213e',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '2px solid #0f3460',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                }}
            >
                <h3 style={{ margin: 0, marginBottom: '12px', fontSize: '18px', color: '#00d9ff', fontWeight: '600' }}>
                    Scene Editor
                </h3>
                <button
                    onClick={addNode}
                    style={{
                        background: '#00d9ff',
                        color: '#0a0e27',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 4px 16px rgba(0, 217, 255, 0.3)',
                        transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.background = '#00f5ff';
                        e.currentTarget.style.boxShadow = '0 6px 24px rgba(0, 217, 255, 0.5)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.background = '#00d9ff';
                        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 217, 255, 0.3)';
                    }}
                >
                    ✨ Add Scene
                </button>
                <div style={{ marginTop: '12px', fontSize: '11px', color: '#8899aa', lineHeight: '1.6' }}>
                    <div>Click sections to collapse/expand</div>
                    <div>Drag to select multiple</div>
                    <div>Ctrl/Cmd+C/X/V: Copy/Cut/Paste</div>
                    <div>Delete: Remove selected</div>
                    <div>Ctrl/Cmd+Z: Undo</div>
                </div>
            </div>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                selectionOnDrag
                panOnDrag={[1, 2]}
                selectionMode={SelectionMode.Partial}
                defaultEdgeOptions={{
                    type: 'smoothstep',
                    animated: true,
                    style: { stroke: '#00d9ff', strokeWidth: 2 },
                }}
            >
                <Background
                    color="#0f3460"
                    variant={BackgroundVariant.Dots}
                    gap={20}
                    size={1.5}
                />
                <Controls
                    style={{
                        background: '#16213e',
                        border: '2px solid #0f3460',
                        borderRadius: '8px',
                    }}
                />
                <MiniMap
                    style={{
                        background: '#16213e',
                        border: '2px solid #0f3460',
                        borderRadius: '8px',
                    }}
                    nodeColor="#00d9ff"
                    maskColor="rgba(0, 0, 0, 0.6)"
                />
            </ReactFlow>

            <style jsx global>{`
                .react-flow__node-sceneNode {
                    background: #16213e !important;
                    border: 2px solid #00d9ff !important;
                    border-radius: 8px !important;
                    padding: 12px !important;
                    color: #ffffff !important;
                    font-weight: 500 !important;
                    box-shadow: 0 4px 16px rgba(0, 217, 255, 0.2) !important;
                }

                .react-flow__node-sceneNode.selected {
                    border-color: #00f5ff !important;
                    box-shadow: 0 0 0 3px rgba(0, 217, 255, 0.4) !important;
                }

                .react-flow__handle {
                    background: #00d9ff !important;
                    border: 2px solid #16213e !important;
                    width: 10px !important;
                    height: 10px !important;
                }

                .react-flow__controls button {
                    background: #0f3460 !important;
                    border: 1px solid #00d9ff !important;
                    color: #00d9ff !important;
                }

                .react-flow__controls button:hover {
                    background: #00d9ff !important;
                    color: #0a0e27 !important;
                }

                .react-flow__selection {
                    background: rgba(0, 217, 255, 0.1) !important;
                    border: 2px solid #00d9ff !important;
                }
            `}</style>
        </div>
    );
}