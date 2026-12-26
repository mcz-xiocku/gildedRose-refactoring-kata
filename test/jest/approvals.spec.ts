/**
 * This test uses [Jest Snapshot](https://goo.gl/fbAQLP).
 *
 * It runs the kata's 30-day simulation (test/golden-master-text-test.ts)
 * and compares what it prints with the stored snapshot.
 *
 * The kata offered a second style, "foo", a snapshot of a single item, and
 * suggested keeping only one. The unit tests in gilded-rose.spec.ts cover
 * single items, so "thirtyDays" is the one kept here.
 */

describe('Gilded Rose Approval', () => {

  let gameConsoleOutput: string;
  let originalConsoleLog: (message: any) => void;
  let originalProcessArgv: string[]

  function gameConsoleLog(msg: string) {
    if (msg) {
      gameConsoleOutput += msg;
    }
    gameConsoleOutput += "\n";
  }

  beforeEach(() => {
    // prepare capturing console.log to our own gameConsoleLog.
    gameConsoleOutput = "";
    originalConsoleLog = console.log;
    console.log = gameConsoleLog;
    originalProcessArgv = process.argv;
  });

  afterEach(() => {
    // reset original console.log
    console.log = originalConsoleLog;
    process.argv = originalProcessArgv;
  });

  it('should thirtyDays', () => {
    process.argv = ["<node>", "<script", "30"];
    require('../golden-master-text-test.ts');
       
    expect(gameConsoleOutput).toMatchSnapshot();
  });

});
