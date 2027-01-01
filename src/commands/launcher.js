// noinspection JSUnresolvedReference
const { Command } = require('commander');

const { cauldronLogger, startMCListening } = require('@jackcooperdev/cauldronengine/logger');
const { launchMinecraft, createMinecraftInstance } = require("../libs/launcher.js");
const path = require("path");
const { getEnginePath } = require("../utils/enviromentManager.js");
const fs = require("fs");
const axios = require('axios')
const { createModpack, createCurseforgePack, createModrinthPack, installModpack } = require("../utils/modpack.js");
const { createOutput } = require("../utils/output");
const { jwtDecode } = require("jwt-decode");
const { checkForExisting, getProfile } = require('../libs/profile.js');



module.exports = {
    start: new Command('start')
        .description('Launch a Minecraft Profile')
        .requiredOption('-n --name <name>', 'Profile Name')
        .option('-m, --account <token>', 'Minecraft Access Token')
        .option('-i, --dry', "Install but dont launch", false)
        .option('-d, --debug', 'output extra debugging information')
        .option('-g, --headless', 'Skip Interactive Elements')
        .option('-o --overrides <overrides>', 'Overrides When Launching (CSV) e.g ram=2,ram_low=1')

        .action(async (options) => {
            try {
                let { name, overrides, account,dry } = options
                let headless = options.headless;
                let offlineMode = false;
                const out = createOutput(headless);
                if (options.debug) {
                    cauldronLogger.level = 4;
                }
                let mc_account = { demo: true, token: "", accountData: {} };

                if (!account) {
                    offlineMode = true;
                } else {
                    mc_account.token = account;
                }
                let accountData;

                if (!offlineMode) {
                    try {
                        accountData = jwtDecode(mc_account.token);
                        mc_account.accountData = jwtDecode(mc_account.token);
                    } catch (e) {
                        console.error(e);
                        if (!headless) {
                            cauldronLogger.error('Invalid Token')
                        } else {
                            out.error('no_account')
                        }
                        process.exit(1);
                    }
                }


                let acceptedOverrides = {
                    'ram': 'jvm',
                    'ram_low': 'jvm',
                    'server_ip': 'game',
                    'username': 'game'
                }
                if (overrides) {
                    overrides = overrides.split(",");
                    let finalOverrides = { jvm: {}, game: {} };
                    for (let override of overrides) {
                        let split = override.split("=");
                        if (acceptedOverrides[split[0]]) {
                            finalOverrides[acceptedOverrides[split[0]]][split[0]] = split[1]
                        }
                    }
                    overrides = finalOverrides;
                } else {
                    overrides = { jvm: {}, game: {} }
                }


                let username = 'Demo';
                if (!offlineMode) {
                    try {
                        cauldronLogger.debug(`Account Verified as: ${mc_account.accountData.pfd[0].name}`);
                        mc_account.demo = false;
                    } catch (e) {
                        if (!headless) {
                            cauldronLogger.error('Invalid Token')
                        } else {
                            out.error('no_account')
                        }
                        process.exit(1);
                    }
                    username = accountData.pfd[0].name
                } else {
                    cauldronLogger.warn('No Valid MC Auth Token Provided Locking to Demo Mode');
                };

                // Check if Profile Exists

                let profileExists = checkForExisting(name);
                if (!profileExists) {
                    out.error('Profile Does not exist! Create one with create!');
                };

                let profile = getProfile(name);


                 let profileInfo = {
                    options: {
                        version: profile.version,
                        loaderInfo: {
                            type: profile.loader.type,
                            version: profile.loader.version
                        }
                    },
                    overrides: overrides
                }

                console.log(profileInfo)
      
                   
                cauldronLogger.debug(profileInfo);
                let sessionName = `quick-${options.mc_loader}-${options.mc_version}`
                if (options.name) {
                    sessionName = options.name
                }

                
                cauldronLogger.info(`Starting Minecraft Version: ${profileInfo.options.version} (${profileInfo.options.loaderInfo.type}) with account ${username}`);
                const startLaunch = await createMinecraftInstance(sessionName, mc_account, profileInfo, options.dry);
                process.stdin.unref();
                if (!options.dry && !options.headless && startLaunch !== 'DETACH') {
                    cauldronLogger.info(`Started Session: ${startLaunch}`)
                    await startMCListening();
                }
                process.exit(0)
            } catch (error) {
                cauldronLogger.error(error);
                process.exit(1);
            }


        }),
};