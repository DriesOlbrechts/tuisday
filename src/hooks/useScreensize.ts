// Credits go to Cahnory and warrenfalk on github for their solution
// https://github.com/vadimdemedes/ink/issues/263#issuecomment-1926026985
// import {useStdout} from 'ink';
// import {useCallback, useEffect, useState} from 'react';
//
// const useScreensize = () => {
// 	const {stdout} = useStdout();
// 	const getSize = useCallback(
// 		() => ({
// 			height: stdout.rows,
// 			width: stdout.columns,
// 		}),
// 		[stdout],
// 	);
// 	const [size, setSize] = useState(getSize);
//
// 	useEffect(() => {
// 		const onResize = () => setSize(getSize());
// 		stdout.on('resize', onResize);
//
// 		return () => {
// 			stdout.off('resize', onResize);
// 		};
// 	}, [stdout, getSize]);
//
// 	return size;
// };
// export default useScreensize;
