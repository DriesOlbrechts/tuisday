// import {Key, useInput} from 'ink';
// import {useInputCtx} from '../contexts/input/inputContext.js';
//
// // NOTE: need to be careful with exceptions as they could cause unwanted side effection
// // For example a very obvious one: shift would make trying to type a capital pass through to the input handlers
// const lockExceptions = ['escape'];
//
// type Options = {
// 	// If false, this handler will not receive any input
// 	isActive?: boolean;
// };
//
// const useInputWithLock = (
// 	callback: (input: string, key: Key) => void,
// 	options?: Options,
// ) => {
// 	const inputContext = useInputCtx();
// 	const isActive = options?.isActive ?? true;
//
// 	return useInput(
// 		(input, key) => {
// 			if (inputContext.lockKeybinds) {
// 				if (
// 					lockExceptions.includes(input) ||
// 					lockExceptions.some(e => key[e as keyof Key])
// 				) {
// 					callback(input, key);
// 				}
// 				return;
// 			}
// 			callback(input, key);
// 		},
// 		{isActive},
// 	);
// };
//
// export default useInputWithLock;
