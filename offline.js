import {build} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
const result=await build({configFile:false,build:{write:false,lib:{entry:'preview.js',formats:['iife'],name:'Preview'}}})
const assets=(result[0]??result).output
writeFileSync('Open-Preview.html',readFileSync('preview.html','utf8').replace(/<script.*?<\/script>/,()=>'<style>'+assets.find(a=>a.fileName.endsWith('.css')).source+'</style><script>'+assets.find(a=>a.type==='chunk').code+'</script>'))

