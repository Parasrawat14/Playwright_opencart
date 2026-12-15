import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

class CustomReporter implements Reporter {
  onBegin(_config: FullConfig, suite: Suite): void {
    console.log(`Starting ${suite.allTests().length} tests`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    console.log(`${test.title}: ${result.status}`);
  }

  onEnd(_result: FullResult): void {
    console.log("Test run complete");
  }
}

export default CustomReporter;
