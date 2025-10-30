const path = require('path');

module.exports = {
    mode: 'production',
    entry: {
        'load-test': './src/tests/load-test.ts',
        'smoke-test': './src/tests/smoke-test.ts',
        'spike-test': './src/tests/spike-test.ts',
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].js',
        library: {
            type: 'commonjs',
        },
    },
    resolve: {
        extensions: ['.ts', '.js'],
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
        ],
    },
    target: 'web',
    externals: [
        function ({ context, request }, callback) {
            if (/^k6(\/.*)?/.test(request)) {
                return callback(null, 'commonjs ' + request);
            }
            callback();
        },
    ],
    stats: {
        colors: true,
    },
    devtool: 'source-map',
};