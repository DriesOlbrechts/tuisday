import {createContext, use} from 'react';

export type Filter = {
	id: string;
	value: unknown;
};

type BoardFiltersValue = {
	filters?: Filter[];
	setFilters?: React.Dispatch<React.SetStateAction<Filter[] | undefined>>;
	addFilter?: (id: string, value: unknown) => void;
	clearFilter?: (id: string) => void;
};

export const BoardFiltersContext = createContext<BoardFiltersValue>({});

export const useBoardFilters = () => {
	const ctx = use(BoardFiltersContext);
	if (!ctx)
		throw Error('useBoardFilters must be used within a board filters provider');
	return ctx;
};
