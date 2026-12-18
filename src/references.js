export const refs=[
 ['Zero Point • aircraft location','https://www.google.com/maps/search/?api=1&query=31.4503435,74.2924593'],
 ['Jet 1203 • UMT Sociology','https://www.facebook.com/reel/682955314672447'],
 ['Jet 1203 • garden view','https://www.instagram.com/p/DVX87WSjFYn/'],
 ['Jet 1203 • aircraft detail','https://www.instagram.com/p/DgJxlAUll9H/'],
 ['Campus reference • Facebook','https://www.facebook.com/share/r/1KeKriStHV/?mibextid=wwXIfr'],
 ['Campus reference • YouTube','https://www.youtube.com/watch?v=8uKr_7huPc4'],
 ['Campus reference • short','https://www.youtube.com/shorts/CUuItc8pBd4'],
 ['UMT • Juice Corner and photocopy shops','https://admin.umt.edu.pk/Media/Site/UMT/SubSites/ORG/FileManager/2026/oct/Handbook%20Graduate%20Studies%202025-26%20050526.pdf#page=73'],
 ['UMT • Happiness Center opening','https://spp.umt.edu.pk/happinesscenter/Inauguration-of-Happiness-Center.aspx'],
 ['UMT • solar and shuttle','https://admin.umt.edu.pk/Media/Site/tks2018/FileManager/2022/climate/UMT%20Climate%20Action%20Plan.pdf#page=19'],
 ['UMT • campus images','https://www.umt.edu.pk/ote/Knowledge-Base/UMT-ZOOM-Backgrounds.aspx'],
 ['Design school • Wikimedia Commons','https://upload.wikimedia.org/wikipedia/commons/0/06/UMT_SDT_Building.jpg'],
 ['UMT • Happiness Center','https://spp.umt.edu.pk/happinesscenter/Contact-and-Follow-Us.aspx'],
 ['Maps • Happiness Center pin','https://www.google.com/maps/search/?api=1&query=Happiness+Center+UMT+Lahore'],
 ['Maps • Girls Gate photos','https://www.google.com/maps/search/?api=1&query=Girls+Gate+UMT+Lahore'],
 ['Maps • Cafeteria photos','https://www.google.com/maps/search/?api=1&query=UMT+Cafeteria+Lahore'],
 ['December walk • Greens and palm drive','https://www.youtube.com/shorts/OIHOHl0UqKs'],
 ['Night walk • SAI and tower','https://www.youtube.com/shorts/LKhaTP9x8uc'],
 ['Poly Haven • CC0 surface scans','https://polyhaven.com/textures'],
 ['UMT • Campus map and key','https://oin.umt.edu.pk/Campus-map.aspx'],
 ['Campus plan • 2021','https://admin.umt.edu.pk/Media/Site/oin/FileManager/2021/Map-only.jpg'],
 ['Cohort 1 • Wikimedia Commons','https://commons.wikimedia.org/wiki/File:UMT_Cohort_Building_1.jpg'],
 ['Google Maps • Johar Town','https://www.google.com/maps/search/?api=1&query=University+of+Management+and+Technology+Lahore&query_place_id=ChIJ65_p4EMBGTkRht30_543OQ8'],
 ['UMT • Labelled panorama','https://admin.umt.edu.pk/Media/Site/oia1/Post/ExploreUmt/6382106665300580845.jpg.ashx?quality=80'],
 ['UMT • Mosque gallery','https://www.umt.edu.pk/mosque/Pictorial-Highlights.aspx'],
 ['UMT • School of AI','https://sai.umt.edu.pk/'],
 ['UMT • Cohort 2 and Admin','https://www.umt.edu.pk/news/Convocation-Gowns-and-Invitation-Cards-Collection-Schedule.aspx'],
 ['UMT • School and block names','https://admin.umt.edu.pk/Media/Site/qac/FileManager/2025/SCA%20%26%20CASTECH%20V4.pdf'],
 ...[['New building','reel/DfUEl6bIQjh'],['Arcade seating','reel/DerHasTMFzU'],['Night aerials','p/Del9Wwel2_4'],['Walkway lights','reel/DfNCZRVsC1M'],['View across the mosque','reel/DePaUWPqmWp'],['UMT • December 2','reel/DgcnRkvBWuI'],['UMT • December 11','reel/DgzyXnthxy_']].map(([n,k])=>[n,'https://www.instagram.com/'+k+'/']),
 ...[['New building tour','-NL24KjiQlY'],['Mosque walkthrough','Pps-81MqVTI'],['Fall 2026 orientation','arC3edBKwQU'],['Campus walkthrough','X_IlzUc9eo0'],['Smart campus tour','AQF5dXx7LRw']].map(([n,k])=>[n,'https://www.youtube.com/watch?v='+k])]

// Distinguish footage and photographs from broad context and plan references.
const indexByStop = [
 [28,35,5,6], [16,23], [23,20], [23,20], [23,20], [23,20], [23,20], [31,9,16],
 [20,22], [15,20], [22,16,20,4], [26,20], [21,25,17], [24,36,32], [11,20], [20,27],
 [26,20], [20,22], [0,1,2,3], [20,23], [15,20], [20,23], [11,20], [16,23], [20,26],
 [14,20], [8,12,13], [16,23], [1,2,3,0], [20,11], [7,15], [7,20], [20,26], [21,26],
 [20,11], [11,20], [9,20], [16,23], [20,22], [23,16], [16,17], [31,23,9]
]
export const referencesFor=i=>(indexByStop[i]||[20]).map(k=>refs[k])
