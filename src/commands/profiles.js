// noinspection JSUnresolvedReference

const { Command } = require('commander');
const { resetCauldron, initializeCauldron, listInstalledVersions } = require('../libs/system.js');
const { createOutput } = require("../utils/output");
const { extractModpackDetails, saveProfile, checkForExisting } = require('../libs/profile.js');
const { installModpack } = require('../utils/modpack.js');
module.exports = {
   
    test: new Command('test2')
        .description('Test Command To test features')
        .option('-n, --headless', 'Skip Interactive Elements')
        .action(async (options) => {
            let headless = options.headless;
            console.log('how much dedatted wam do i need for my server?')
            try {
                const out = createOutput(headless);
                out.success({ 'message': 'OK' })

            } catch (e) {
                console.log(e)
            }
            process.exit(0);

        }),
    createProfile: new Command('create')
        .description('Test Command To test features')
        .option('-v, --mc_version <type>', 'Minecraft Version')
        .option('-l, --mc_loader <type>', 'Minecraft Loader', 'vanilla')
        .option('-x, --mc_loader_version <type>', 'Minecraft Loader Version', undefined)
        .option('-n --name <name>', 'Instance Name')
        .option('-m --modpack <name>', 'Modpack Name')
        .option('-d, --debug', 'output extra debugging information')
        .option('-g, --headless', 'Skip Interactive Elements')
        .action(async (options) => {
            let headless = options.headless;
            try {
                const out = createOutput(headless);
                let {mc_loader,mc_version,mc_loader_version,name,modpack,debug} = options;
                let profileInfo;
                if (modpack) {
                    //Extract From Modpack Data (Inherit)
                    profileInfo = await extractModpackDetails(modpack);
                    if (!name) {
                        profileInfo.name = profileInfo.modpackInfo.name;
                    };
                    if (checkForExisting(profileInfo.name)) {
                        return out.error('Profile Already Exists');
                    }
                    out.data('Installing Modpack')
                    await installModpack(profileInfo.modpackInfo.name,profileInfo.name);
                    out.data('Modpack Installed');
                } else {
                    if (!mc_loader || !mc_version || !name) {
                        return out.error('Missing Required Fields!')
                    };
                    profileInfo = {
                        version:mc_version,
                        name,
                        loader:{type:mc_loader,version:mc_loader_version || 'latest'}
                    }
                };
                if (checkForExisting(profileInfo.name)) {
                    return out.error('Profile Already Exists');
                }
                saveProfile(profileInfo);
                out.data('Profile Saved')
                if (headless) {
                    out.data(profileInfo);
                }
                out.success({ 'message': 'OK' })

            } catch (e) {
                console.log(e)
            }
            process.exit(0);

        }),
};