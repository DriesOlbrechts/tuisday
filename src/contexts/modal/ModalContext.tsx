import {createContext, use} from 'react';

type ModalContextValue = {
	isModalOpen?: boolean;
	setModalOpen?: (open: boolean) => void;
};

export const ModalContext = createContext<ModalContextValue>({});

export const useModal = () => {
	const ctx = use(ModalContext);
	if (!ctx) throw Error('useModal must be used within a ModalProvider');
	return ctx;
};
