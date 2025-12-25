const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry: "./src/index.tsx",
    mode: 'production',
    devtool: 'inline-source-map',
    devServer: {
        port: 8080,
        historyApiFallback: true,
        proxy: [
            {
              context: ["/api"],
              target: "http://localhost:8081",
              changeOrigin: true,
              secure: false
            }
          ],
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
            {
                test: /\.css$/i,
                use: [
                    'style-loader',
                    {
                      loader: 'css-loader',
                      options: {
                        modules: {
                          namedExport: false,
                        },
                      },
                    },
                  ],
            },
        ],
    },
    resolve: {
        extensions: ['.tsx', '.ts', '.js']
    },
    plugins: [
        new HtmlWebpackPlugin({
        //  template: './public/index.html',
        //  inject: 'body'
          template: "./public/index.html",
          filename: "index.html"
        })
      ],
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'bundle.js',
        clean: true,
        //publicPath: '/',
    },
}

