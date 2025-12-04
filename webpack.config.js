const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerWebpackPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const EslintWebpackPlugin = require('eslint-webpack-plugin');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');

const IS_DEV = process.env.NODE_ENV === 'development';
const IS_PROD = !IS_DEV;
const IS_ANALYZE = process.env.ANALYZE === 'true';

const optimization = () => {
  const config = {
    splitChunks: {
      chunks: 'all',
    },
  };

  if (IS_PROD) {
    config.minimizer = [
      new CssMinimizerWebpackPlugin(),
      new TerserPlugin(),
    ];
  }

  return config;
}

const filename = (ext) => {
  return IS_DEV ?
    `[name].${ext}` :
    `[name].[contenthash].${ext}`;
}

const cssLoaders = (...extra) => {
  const loaders = [
    IS_DEV ? 'style-loader' : MiniCssExtractPlugin.loader,
    'css-loader',
  ];

  if (extra.length) {
    loaders.push(...extra);
  }

  return loaders;
};

const babelLoader = (additionalPresets = []) => {
  return {
    loader: 'babel-loader',
    options: {
      cacheDirectory: true,
      presets: [
        '@babel/preset-env',
        ...additionalPresets,
      ],
    },
  };
};

const setPlugins = () => {
  const plugins = [
    new HtmlWebpackPlugin({
      template: './index.html'
    }),
    new CleanWebpackPlugin(),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, 'src/assets/favicon/favicon.ico'),
          to: path.resolve(__dirname, 'dist/assets/favicon'),
        },
      ],
    }),
    new MiniCssExtractPlugin({
      filename: filename('css'),
    }),
    new EslintWebpackPlugin({
      extensions: ['js', 'jsx', 'ts', 'tsx'],
      fix: true,
      emitWarning: IS_DEV,
    }),
  ]

  if (IS_ANALYZE) {
    plugins.push(new BundleAnalyzerPlugin());
  }

  return plugins;
}

module.exports = {
  context: path.resolve(__dirname, 'src'),
  mode: 'development',
  entry: {
    main: './index.jsx',
    stat: './statistics.ts',
  },
  target: 'web',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: filename('js'),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@css': path.resolve(__dirname, 'src/css'),
      '@assets': path.resolve(__dirname, 'src/assets'),
    },
    extensions: ['.js', '.json', '.jsx', '.ts', '.tsx',],
  },
  optimization: optimization(),
  devServer: {
    port: 4200,
    hot: true,
    open: true,
    compress: true,
    historyApiFallback: true,
    liveReload: true,
    static: {
      directory: path.resolve(__dirname, 'dist'),
      publicPath: '/',
    },
    client: {
      overlay: true,
      progress: true,
    },
    watchFiles: {
      paths: ['src/**/*'],
    },
  },
  devtool: IS_DEV ? 'source-map' : false,
  plugins: setPlugins(),
  module: {
    rules: [
      {
        test: /\.m?js$/,
        exclude: /node_modules/,
        use: babelLoader(),
      },
      {
        test: /\.jsx$/,
        exclude: /node_modules/,
        use: babelLoader(['@babel/preset-react']),
      },
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: babelLoader(['@babel/preset-typescript']),
      },
      {
        test: /\.tsx$/,
        exclude: /node_modules/,
        use: babelLoader(['@babel/preset-typescript', '@babel/preset-react']),
      },
      {
        test: /\.css$/,
        use: cssLoaders(),
      },
      {
        test: /\.less$/,
        use: cssLoaders('less-loader'),
      },
      {
        test: /\.s[ac]ss$/,
        use: cssLoaders('sass-loader'),
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif|webp|ico)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/images/[name].[hash][ext]',
        },
      },
      {
        test: /\.(woff|woff2|ttf|eot)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/fonts/[name].[hash][ext]',
        },
      },
      {
        test: /\.xml$/,
        use: [
          'xml-loader'
        ],
      },
      {
        test: /\.csv$/,
        use: [
          'csv-loader'
        ],
      },
    ],
  }
}