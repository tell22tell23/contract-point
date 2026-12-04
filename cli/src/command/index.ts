import { program } from "commander";
import { init } from "./init";

program
    .name('contract-sentry')
    .description('A CLI tool for api synchronization and contract management')
    .version('0.0.1')

program
    .command('init')
    .description('Initialize the contract-sentry configuration')
    .argument('<project-location>')
    .argument('[project-name]')
    .action(init)

program.parse();
