import React, {createContext, use} from 'react';

type InputValue = {
	lockKeybinds?: boolean;
	setLockKeybinds?: React.Dispatch<React.SetStateAction<boolean>>;
};
export const InputContext = createContext<InputValue>({lockKeybinds: false});

export const useInputCtx = () => {
	const ctx = use(InputContext);
	if (!ctx) throw Error('useInputCtx must be used within an inputCtx provider');
	return ctx;
};
