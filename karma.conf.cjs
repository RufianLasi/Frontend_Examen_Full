module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    files: [
      { pattern: 'src/tests/**/*.spec.js', watched: false }
    ],
    preprocessors: {
      'src/tests/**/*.spec.js': ['esbuild']
    },
    esbuild: {
      target: 'es2020',
      resolveExtensions: ['.jsx', '.js'],
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx'
      },
      define: {
        'process.env.NODE_ENV': '"test"'
      }
    },
    reporters: ['progress'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: false,
    browsers: ['Chrome'],
    singleRun: true,
    concurrency: Infinity
  });
};