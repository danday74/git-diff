'use strict'

var cp = require('child_process')
var imp = require('../../../test/_js/testImports')

var HASH = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n'

describe('generateDiff', function() {

  var sandbox

  beforeEach(function() {
    sandbox = imp.sinon.sandbox.create()
  })

  afterEach(function() {
    sandbox.restore()
    delete require.cache[require.resolve('./index')]
  })

  function freshGenerateDiff() {
    delete require.cache[require.resolve('./index')]
    return require('./index')
  }

  function options() {
    return {color: false, wordDiff: false, flags: null}
  }

  describe('error handling', function() {

    it('returns undefined when hashing fails with status and stderr', function() {
      var err = new Error('hash failed')
      err.status = 128
      err.stderr = 'fatal: hash failed'
      sandbox.stub(cp, 'execFileSync').throws(err)

      var actual = freshGenerateDiff()('a', 'b', options())

      imp.expect(actual).to.be.undefined
    })

    it('returns undefined when hashing fails without status or stderr', function() {
      sandbox.stub(cp, 'execFileSync').throws(new Error('hash failed'))

      var actual = freshGenerateDiff()('a', 'b', options())

      imp.expect(actual).to.be.undefined
    })

    it('returns undefined when git diff fails without status or stderr', function() {
      sandbox.stub(cp, 'execFileSync').callsFake(function(cmd, args) {
        if (args.indexOf('hash-object') > -1) return HASH
        throw new Error('diff failed')
      })

      var actual = freshGenerateDiff()('a', 'b', options())

      imp.expect(actual).to.be.undefined
    })
  })
})
