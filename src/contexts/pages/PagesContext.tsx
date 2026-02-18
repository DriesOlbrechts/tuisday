import {createContext, use} from 'react';

export type Pages = 'root' | 'boardselector' | 'board';

type PagesValue = {
	currentPage?: Pages;
	entityId?: string;
	setCurrentpage?: React.Dispatch<React.SetStateAction<Pages>>;
};

export const PagesContext = createContext<PagesValue>({currentPage: 'root'});

export const usePages = () => {
	const ctx = use(PagesContext);
	if (!ctx) throw Error('usePages must be used within a pages provider');
	return ctx;
};
