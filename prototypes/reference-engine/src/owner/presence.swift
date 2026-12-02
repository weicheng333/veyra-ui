import Foundation
import LocalAuthentication

guard CommandLine.arguments.count == 2 else { exit(2) }
let context = LAContext()
context.localizedFallbackTitle = ""
var policyError: NSError?
guard context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &policyError) else { exit(2) }
context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: CommandLine.arguments[1]) { allowed, _ in
    exit(allowed ? 0 : 1)
}
dispatchMain()
